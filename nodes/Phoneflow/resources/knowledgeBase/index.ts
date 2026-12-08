import type { INodeProperties } from 'n8n-workflow';

import { sendBinaryAsFile, toBinaryItem } from '../../shared/binary';
import { returnAllOrLimit } from '../../shared/descriptions';

const showOnlyForDocuments = {
	resource: ['knowledgeBaseDocument'],
};

const show = (...operation: string[]) => ({ show: { ...showOnlyForDocuments, operation } });

const documentUrl = '=/knowledge-base/documents/{{ toPathSegment($parameter.documentId) }}';

export const knowledgeBaseDocumentDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showOnlyForDocuments },
		options: [
			{
				name: 'Delete',
				value: 'delete',
				action: 'Delete a knowledge base document',
				description: 'Delete a document and remove it from the search index',
				routing: { request: { method: 'DELETE', url: documentUrl } },
			},
			{
				name: 'Download',
				value: 'download',
				action: 'Download a knowledge base document',
				description: 'Download the uploaded file',
				routing: {
					request: {
						method: 'GET',
						url: `${documentUrl}/file`,
						encoding: 'arraybuffer',
						json: false,
						returnFullResponse: true,
					},
					output: { postReceive: [toBinaryItem] },
				},
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get a knowledge base document',
				description: 'Get a document and its indexing status',
				routing: { request: { method: 'GET', url: documentUrl } },
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many knowledge base documents',
				description: 'Get many documents of the knowledge base',
				routing: { request: { method: 'GET', url: '/knowledge-base/documents' } },
			},
			{
				name: 'Upload',
				value: 'upload',
				action: 'Upload a knowledge base document',
				description: 'Upload a file so agents can search it',
				routing: {
					request: { method: 'POST', url: '/knowledge-base/documents' },
					send: { preSend: [sendBinaryAsFile] },
				},
			},
		],
		default: 'upload',
	},
	{
		displayName: 'Document ID',
		name: 'documentId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 7f3a1c9e-4b2d-4e6f-8a0c-1d5b9e7f2a63',
		displayOptions: show('get', 'download', 'delete'),
	},
	{
		displayName: 'Input Binary Field',
		name: 'binaryPropertyName',
		type: 'string',
		required: true,
		default: 'data',
		hint: 'The name of the input binary field with the file to upload',
		displayOptions: show('upload'),
	},
	{
		displayName: 'Put Output File in Field',
		name: 'binaryPropertyName',
		type: 'string',
		required: true,
		default: 'data',
		hint: 'The name of the output binary field to put the file in',
		displayOptions: show('download'),
	},

	...returnAllOrLimit('knowledgeBaseDocument', 'getAll', { paginated: false }),
];
