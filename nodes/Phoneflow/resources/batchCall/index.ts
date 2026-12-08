import type { INodeProperties } from 'n8n-workflow';

import { agentSelect, phoneNumberSelect, returnAllOrLimit } from '../../shared/descriptions';
import { buildBatchCallRecipients } from '../../shared/utils';

const showOnlyForBatchCalls = {
	resource: ['batchCall'],
};

const show = (...operation: string[]) => ({ show: { ...showOnlyForBatchCalls, operation } });

export const batchCallDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showOnlyForBatchCalls },
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create a batch call',
				description: 'Call a list of numbers with an agent, now or at a scheduled time',
				routing: {
					request: { method: 'POST', url: '/batch-calls' },
					send: { preSend: [buildBatchCallRecipients] },
				},
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get a batch call',
				description: 'Get a batch call',
				routing: {
					request: {
						method: 'GET',
						url: '=/batch-calls/{{ toPathSegment($parameter.batchCallId) }}',
					},
				},
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many batch calls',
				description: 'Get many batch calls',
				routing: { request: { method: 'GET', url: '/batch-calls' } },
			},
		],
		default: 'create',
	},
	{
		displayName: 'Batch Call ID',
		name: 'batchCallId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 8e4c2a6f-1b3d-4f9a-b5e7-0d2c8a4f6b13',
		displayOptions: show('get'),
	},

	// Create
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. December reminders',
		displayOptions: show('create'),
		routing: { send: { type: 'body', property: 'name' } },
	},
	{
		...phoneNumberSelect,
		displayName: 'From Phone Number',
		description: 'Phone number of your organization to call from. It needs a SIP trunk.',
		displayOptions: show('create'),
		routing: { send: { type: 'body', property: 'phoneNumberId', value: '={{ $value }}' } },
	},
	{
		...agentSelect,
		description: 'Agent that talks on the calls',
		displayOptions: show('create'),
		routing: { send: { type: 'body', property: 'agentId', value: '={{ $value }}' } },
	},
	{
		displayName: 'Recipients (JSON)',
		name: 'recipients',
		type: 'json',
		required: true,
		default: '[\n  { "toNumber": "+14155550188", "variables": { "first_name": "Ada" } }\n]',
		description:
			"Up to 500 people to call, each with a number in E.164 format and optional values for the agent's dynamic variables. To call every input item, map $input.all() into this list with an expression and turn on Execute Once in the node settings.",
		hint: 'To call every input item, map $input.all() and turn on Execute Once',
		displayOptions: show('create'),
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show('create'),
		options: [
			{
				displayName: 'Agent Version Name or ID',
				name: 'agentVersionId',
				type: 'options',
				typeOptions: {
					loadOptionsMethod: 'getAgentVersions',
					loadOptionsDependsOn: ['agentId.value'],
				},
				default: '',
				description:
					'Published version of the agent to run. Defaults to the draft. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
				routing: {
					send: { type: 'body', property: 'agentVersionId', value: '={{ $value || undefined }}' },
				},
			},
			{
				displayName: 'Scheduled At',
				name: 'scheduledAt',
				type: 'dateTime',
				default: '',
				description: 'When to place the calls. Leave empty to call right away.',
				routing: {
					send: {
						type: 'body',
						property: 'scheduledAt',
						value: '={{ new Date($value).toISOString() }}',
					},
				},
			},
		],
	},

	...returnAllOrLimit('batchCall', 'getAll', { paginated: false }),
];
