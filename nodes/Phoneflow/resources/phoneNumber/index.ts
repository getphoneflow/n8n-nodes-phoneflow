import type { INodeProperties } from 'n8n-workflow';

import { agentSelect, phoneNumberSelect, returnAllOrLimit } from '../../shared/descriptions';

const showOnlyForPhoneNumbers = {
	resource: ['phoneNumber'],
};

const show = (...operation: string[]) => ({ show: { ...showOnlyForPhoneNumbers, operation } });

const agentVersionOption = (dependsOn: string): INodeProperties => ({
	displayName: 'Agent Version Name or ID',
	name: 'agentVersionId',
	type: 'options',
	typeOptions: { loadOptionsMethod: 'getAgentVersions', loadOptionsDependsOn: [dependsOn] },
	default: '',
	description:
		'Published version to answer with. Defaults to the latest draft. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
	routing: { send: { type: 'body', property: 'agentVersionId', value: '={{ $value || null }}' } },
});

const sipFields: INodeProperties[] = [
	{
		displayName: 'SIP Address',
		name: 'sipAddress',
		type: 'string',
		default: '',
		placeholder: 'e.g. sip.telnyx.com',
		description:
			'Address of your SIP trunk, needed to place outbound calls. Leave empty if the number only receives calls.',
		routing: { send: { type: 'body', property: 'sipAddress', value: '={{ $value || null }}' } },
	},
	{
		displayName: 'SIP Password',
		name: 'sipPassword',
		type: 'string',
		typeOptions: { password: true },
		default: '',
		routing: { send: { type: 'body', property: 'sipPassword' } },
	},
	{
		displayName: 'SIP Username',
		name: 'sipUsername',
		type: 'string',
		default: '',
		routing: { send: { type: 'body', property: 'sipUsername' } },
	},
];

export const phoneNumberDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showOnlyForPhoneNumbers },
		options: [
			{
				name: 'Add',
				value: 'create',
				action: 'Add a phone number',
				description: 'Add a phone number from your SIP provider',
				routing: { request: { method: 'POST', url: '/phone-numbers' } },
			},
			{
				name: 'Delete',
				value: 'delete',
				action: 'Delete a phone number',
				description: 'Remove a phone number from your organization',
				routing: { request: { method: 'DELETE' } },
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get a phone number',
				description: 'Get a phone number of your organization',
				routing: { request: { method: 'GET' } },
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many phone numbers',
				description: 'Get many phone numbers of your organization',
				routing: { request: { method: 'GET', url: '/phone-numbers' } },
			},
			{
				name: 'Update',
				value: 'update',
				action: 'Update a phone number',
				description: 'Change which agent answers a number, or its SIP settings',
				routing: { request: { method: 'PATCH', body: {} } },
			},
		],
		default: 'getAll',
	},
	{
		...phoneNumberSelect,
		routing: { request: { url: '=/phone-numbers/{{ toPathSegment($value) }}' } },
		displayOptions: show('get', 'update', 'delete'),
	},

	// Add
	{
		displayName: 'Number',
		name: 'number',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. +14155550123',
		description: 'Phone number in E.164 format',
		displayOptions: show('create'),
		routing: { send: { type: 'body', property: 'number' } },
	},
	{
		displayName: 'SIP Username',
		name: 'sipUsername',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show('create'),
		routing: { send: { type: 'body', property: 'sipUsername' } },
	},
	{
		displayName: 'SIP Password',
		name: 'sipPassword',
		type: 'string',
		typeOptions: { password: true },
		required: true,
		default: '',
		displayOptions: show('create'),
		routing: { send: { type: 'body', property: 'sipPassword' } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show('create'),
		options: [
			{
				...agentSelect,
				required: false,
				displayName: 'Answering Agent',
				description: 'Agent that answers inbound calls to this number',
				routing: { send: { type: 'body', property: 'agentId', value: '={{ $value }}' } },
			},
			agentVersionOption('additionalFields.agentId.value'),
			sipFields[0],
		],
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
			{
				...agentSelect,
				required: false,
				displayName: 'Answering Agent',
				description:
					'Agent that answers inbound calls to this number. Use Stop Answering to remove it.',
				routing: { send: { type: 'body', property: 'agentId', value: '={{ $value }}' } },
			},
			agentVersionOption('updateFields.agentId.value'),
			{
				displayName: 'Number',
				name: 'number',
				type: 'string',
				default: '',
				placeholder: 'e.g. +14155550123',
				routing: { send: { type: 'body', property: 'number' } },
			},
			...sipFields,
			{
				displayName: 'Stop Answering',
				name: 'stopAnswering',
				type: 'boolean',
				default: true,
				description: 'Whether to remove the answering agent so inbound calls are not answered',
				routing: {
					send: {
						type: 'body',
						property: 'agentId',
						value: '={{ $value ? null : undefined }}',
					},
				},
			},
		],
	},

	...returnAllOrLimit('phoneNumber', 'getAll', { paginated: false }),
];
