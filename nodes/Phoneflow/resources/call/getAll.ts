import type { INodeProperties } from 'n8n-workflow';

import { agentSelect, returnAllOrLimit } from '../../shared/descriptions';

const showOnlyForCallGetAll = {
	operation: ['getAll'],
	resource: ['call'],
};

export const callGetAllDescription: INodeProperties[] = [
	...returnAllOrLimit('call', 'getAll', { paginated: true }),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: showOnlyForCallGetAll },
		options: [
			{
				...agentSelect,
				required: false,
				description: "Only this agent's calls",
				routing: { send: { type: 'query', property: 'agentId', value: '={{ $value }}' } },
			},
			{
				displayName: 'Batch Call ID',
				name: 'batchCallId',
				type: 'string',
				default: '',
				description: 'Only calls placed by this batch call',
				routing: { send: { type: 'query', property: 'batchCallId' } },
			},
			{
				displayName: 'Channel',
				name: 'channel',
				type: 'options',
				options: [
					{ name: 'Phone Call', value: 'phone_call' },
					{ name: 'Web Call', value: 'web_call', description: 'Test calls from the browser' },
				],
				default: 'phone_call',
				routing: { send: { type: 'query', property: 'channel' } },
			},
			{
				displayName: 'Contact ID',
				name: 'contactId',
				type: 'string',
				default: '',
				description: "Only this contact's calls",
				routing: { send: { type: 'query', property: 'contactId' } },
			},
			{
				displayName: 'Direction',
				name: 'direction',
				type: 'options',
				options: [
					{ name: 'Inbound', value: 'inbound' },
					{ name: 'Outbound', value: 'outbound' },
				],
				default: 'outbound',
				routing: { send: { type: 'query', property: 'direction' } },
			},
			{
				displayName: 'Started After',
				name: 'startedAfter',
				type: 'dateTime',
				default: '',
				description: 'Only calls started at or after this time',
				routing: {
					send: {
						type: 'query',
						property: 'startedAfter',
						value: '={{ new Date($value).toISOString() }}',
					},
				},
			},
			{
				displayName: 'Started Before',
				name: 'startedBefore',
				type: 'dateTime',
				default: '',
				description: 'Only calls started at or before this time',
				routing: {
					send: {
						type: 'query',
						property: 'startedBefore',
						value: '={{ new Date($value).toISOString() }}',
					},
				},
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Completed', value: 'completed' },
					{ name: 'In Progress', value: 'in_progress' },
					{ name: 'No Answer', value: 'no_answer', description: 'Outbound call not picked up' },
				],
				default: 'completed',
				routing: { send: { type: 'query', property: 'status' } },
			},
		],
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: showOnlyForCallGetAll },
		options: [
			{
				displayName: 'Sort By',
				name: 'sortBy',
				type: 'options',
				options: [
					{ name: 'Duration', value: 'durationMs' },
					{ name: 'Start Time', value: 'startedAt' },
					{ name: 'Total Cost', value: 'totalCost' },
				],
				default: 'startedAt',
				routing: { send: { type: 'query', property: 'sortBy' } },
			},
			{
				displayName: 'Sort Direction',
				name: 'sortDir',
				type: 'options',
				options: [
					{ name: 'Ascending', value: 'asc' },
					{ name: 'Descending', value: 'desc' },
				],
				default: 'desc',
				routing: { send: { type: 'query', property: 'sortDir' } },
			},
		],
	},
];
