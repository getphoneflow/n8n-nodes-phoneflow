import type { INodeProperties } from 'n8n-workflow';

import { returnAllOrLimit } from '../../shared/descriptions';
import { buildCallExtractionBody, buildCallExtractionUpdateBody } from '../../shared/utils';

const showOnlyForCallExtractions = {
	resource: ['callExtraction'],
};

const show = (...operation: string[]) => ({
	show: { ...showOnlyForCallExtractions, operation },
});

const valueTypeOptions = [
	{ name: 'Boolean', value: 'boolean', description: 'Yes or no, such as "Booked"' },
	{ name: 'Number', value: 'number', description: 'A number, such as "Party size"' },
	{ name: 'Text', value: 'string', description: 'Free text, or one of a list of choices' },
];

const valueOptionFields = (showType: boolean): INodeProperties[] => [
	{
		displayName: 'Choices',
		name: 'choices',
		type: 'string',
		default: '',
		placeholder: 'e.g. breakfast, lunch, dinner',
		description: 'Comma-separated allowed values for a Text value. Leave empty for free text.',
	},
	{
		displayName: 'Maximum',
		name: 'maximum',
		type: 'number',
		default: 0,
		description: 'Largest allowed value for a Number value',
	},
	{
		displayName: 'Minimum',
		name: 'minimum',
		type: 'number',
		default: 0,
		description: 'Smallest allowed value for a Number value',
	},
	{
		displayName: 'Model',
		name: 'model',
		type: 'string',
		default: '',
		placeholder: 'e.g. openai/gpt-5.4-mini',
		description: 'Model that reads the transcript. Leave empty for the default.',
	},
	...(showType
		? [
				{
					displayName: 'Value Type',
					name: 'valueType',
					type: 'options' as const,
					options: valueTypeOptions,
					default: 'boolean',
				},
			]
		: []),
];

const agentsField = (required: boolean): INodeProperties => ({
	displayName: 'Agent Names or IDs',
	name: 'agentIds',
	type: 'multiOptions',
	typeOptions: { loadOptionsMethod: 'getAgents' },
	required,
	default: [],
	description:
		'Agents whose completed calls run this extraction. Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
});

export const callExtractionDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showOnlyForCallExtractions },
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create a call extraction',
				description: 'Define a value to extract from the transcript of every completed call',
				routing: {
					request: { method: 'POST', url: '/call-extractions' },
					send: { preSend: [buildCallExtractionBody] },
				},
			},
			{
				name: 'Delete',
				value: 'delete',
				action: 'Delete a call extraction',
				description: 'Delete a call extraction',
				routing: {
					request: {
						method: 'DELETE',
						url: '=/call-extractions/{{ toPathSegment($parameter.callExtractionId) }}',
					},
				},
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get a call extraction',
				description: 'Get a call extraction',
				routing: {
					request: {
						method: 'GET',
						url: '=/call-extractions/{{ toPathSegment($parameter.callExtractionId) }}',
					},
				},
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many call extractions',
				description: 'Get many call extractions',
				routing: { request: { method: 'GET', url: '/call-extractions' } },
			},
			{
				name: 'Update',
				value: 'update',
				action: 'Update a call extraction',
				description: 'Change a call extraction. Fields you leave out keep their value.',
				routing: {
					request: {
						method: 'PUT',
						url: '=/call-extractions/{{ toPathSegment($parameter.callExtractionId) }}',
					},
					send: { preSend: [buildCallExtractionUpdateBody] },
				},
			},
		],
		default: 'getAll',
	},
	{
		displayName: 'Call Extraction ID',
		name: 'callExtractionId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 5b1e9d3f-7a2c-4f8e-a6d0-9c3b7e1f5a28',
		displayOptions: show('get', 'update', 'delete'),
	},

	// Create
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. Booked',
		description: 'Name of the extracted value, shown in call results and webhooks',
		displayOptions: show('create'),
	},
	{
		displayName: 'Description',
		name: 'description',
		type: 'string',
		typeOptions: { rows: 3 },
		required: true,
		default: '',
		placeholder: 'e.g. Whether the caller booked a table during the call',
		description: 'Instructions for the model on what to extract',
		displayOptions: show('create'),
	},
	{
		displayName: 'Value Type',
		name: 'valueType',
		type: 'options',
		options: valueTypeOptions,
		required: true,
		default: 'boolean',
		displayOptions: show('create'),
	},
	{ ...agentsField(true), displayOptions: show('create') },
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show('create'),
		options: valueOptionFields(false),
	},

	// Update
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show('update'),
		options: [
			agentsField(false),
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				typeOptions: { rows: 3 },
				default: '',
				description: 'Instructions for the model on what to extract',
			},
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				default: '',
			},
			...valueOptionFields(true),
		],
	},

	...returnAllOrLimit('callExtraction', 'getAll', { paginated: false }),
];
