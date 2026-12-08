import type { INodeProperties } from 'n8n-workflow';

import { agentSelect, phoneNumberSelect } from '../../shared/descriptions';

const showOnlyForCallPlace = {
	operation: ['place'],
	resource: ['call'],
};

const keyValueValues = (keyName: string, keyPlaceholder: string, valuePlaceholder: string) => [
	{
		displayName: 'Values',
		name: 'values',
		values: [
			{
				displayName: keyName,
				name: 'key',
				type: 'string' as const,
				default: '',
				placeholder: keyPlaceholder,
			},
			{
				displayName: 'Value',
				name: 'value',
				type: 'string' as const,
				default: '',
				placeholder: valuePlaceholder,
			},
		],
	},
];

export const callPlaceDescription: INodeProperties[] = [
	{
		...phoneNumberSelect,
		displayName: 'From Phone Number',
		description: 'Phone number of your organization to call from. It needs a SIP trunk.',
		displayOptions: { show: showOnlyForCallPlace },
		routing: {
			send: { type: 'body', property: 'phoneNumberId', value: '={{ $value }}' },
		},
	},
	{
		displayName: 'To Number',
		name: 'toNumber',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. +14155550188',
		description: 'Number to call, in E.164 format',
		displayOptions: { show: showOnlyForCallPlace },
		routing: {
			send: { type: 'body', property: 'toNumber', value: '={{ $value.replace(/[\\s()-]/g, "") }}' },
		},
	},
	{
		...agentSelect,
		description: 'Agent that talks on the call',
		displayOptions: { show: showOnlyForCallPlace },
		routing: {
			send: { type: 'body', property: 'agentId', value: '={{ $value }}' },
		},
	},
	{
		displayName: 'Dynamic Variables',
		name: 'variables',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		placeholder: 'Add Variable',
		default: {},
		description: "Values for the agent's dynamic variables, such as the callee's name",
		displayOptions: { show: showOnlyForCallPlace },
		options: keyValueValues('Name', 'e.g. first_name', 'e.g. Ada'),
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: showOnlyForCallPlace },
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
					send: {
						type: 'body',
						property: 'agentVersionId',
						value: '={{ $value || undefined }}',
					},
				},
			},
			{
				displayName: 'Metadata',
				name: 'metadata',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				placeholder: 'Add Metadata',
				default: {},
				description:
					'Your own key-value pairs stored on the call and included in webhooks, such as a CRM lead ID',
				options: keyValueValues('Key', 'e.g. lead_id', 'e.g. crm_48213'),
			},
		],
	},
];
