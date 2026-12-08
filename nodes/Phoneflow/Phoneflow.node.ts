import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';

import { agentDescription } from './resources/agent';
import { batchCallDescription } from './resources/batchCall';
import { callExtractionDescription } from './resources/callExtraction';
import { knowledgeBaseDocumentDescription } from './resources/knowledgeBase';
import { callDescription } from './resources/call';
import { contactDescription } from './resources/contact';
import { phoneNumberDescription } from './resources/phoneNumber';
import { searchAgents } from './listSearch/searchAgents';
import { searchPhoneNumbers } from './listSearch/searchPhoneNumbers';
import { getAgents } from './loadOptions/getAgents';
import { getAgentVersions } from './loadOptions/getAgentVersions';

export class Phoneflow implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Phoneflow',
		name: 'phoneflow',
		icon: { light: 'file:phoneflow.svg', dark: 'file:phoneflow.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Place calls with Phoneflow voice agents and manage agents, numbers and knowledge',
		defaults: {
			name: 'Phoneflow',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'phoneflowApi', required: true }],
		requestDefaults: {
			baseURL: '={{$credentials.baseUrl}}/v1',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Agent', value: 'agent' },
					{ name: 'Batch Call', value: 'batchCall' },
					{ name: 'Call', value: 'call' },
					{ name: 'Call Extraction', value: 'callExtraction' },
					{ name: 'Contact', value: 'contact' },
					{ name: 'Knowledge Base Document', value: 'knowledgeBaseDocument' },
					{ name: 'Phone Number', value: 'phoneNumber' },
				],
				default: 'call',
			},
			...callDescription,
			...agentDescription,
			...phoneNumberDescription,
			...contactDescription,
			...batchCallDescription,
			...callExtractionDescription,
			...knowledgeBaseDocumentDescription,
		],
	};

	methods = {
		listSearch: {
			searchAgents,
			searchPhoneNumbers,
		},
		loadOptions: {
			getAgents,
			getAgentVersions,
		},
	};
}
