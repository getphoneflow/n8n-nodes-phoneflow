import type { INodeProperties } from 'n8n-workflow';

import { returnAllOrLimit } from '../../shared/descriptions';

const showOnlyForContacts = {
	resource: ['contact'],
};

const showOnlyForContactGetAll = {
	...showOnlyForContacts,
	operation: ['getAll'],
};

export const contactDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showOnlyForContacts },
		options: [
			{
				name: 'Get',
				value: 'get',
				action: 'Get a contact',
				description: 'Get a contact by ID',
				routing: {
					request: { method: 'GET', url: '=/contacts/{{ toPathSegment($parameter.contactId) }}' },
				},
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many contacts',
				description: 'Get many contacts, optionally by phone number or external ID',
				routing: {
					request: { method: 'GET', url: '/contacts' },
					output: {
						postReceive: [{ type: 'rootProperty', properties: { property: 'items' } }],
					},
				},
			},
		],
		default: 'getAll',
	},
	{
		displayName: 'Contact ID',
		name: 'contactId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 4e8b2c6a-1f3d-4a9e-b7c5-8d0f6e2a4b19',
		displayOptions: { show: { ...showOnlyForContacts, operation: ['get'] } },
	},
	...returnAllOrLimit('contact', 'getAll', { paginated: true }),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: showOnlyForContactGetAll },
		options: [
			{
				displayName: 'External ID',
				name: 'externalId',
				type: 'string',
				default: '',
				description: 'Only the contact with this ID from your own system',
				routing: { send: { type: 'query', property: 'externalId' } },
			},
			{
				displayName: 'Phone Number',
				name: 'phoneNumber',
				type: 'string',
				default: '',
				placeholder: 'e.g. +14155550188',
				description: 'Only the contact with this phone number, in E.164 format',
				routing: { send: { type: 'query', property: 'phoneNumber' } },
			},
		],
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: showOnlyForContactGetAll },
		options: [
			{
				displayName: 'Sort By',
				name: 'sortBy',
				type: 'options',
				options: [
					{ name: 'Call Count', value: 'callCount' },
					{ name: 'First Call', value: 'firstCallAt' },
					{ name: 'Latest Call', value: 'latestCallAt' },
					{ name: 'Total Duration', value: 'totalDurationMs' },
				],
				default: 'latestCallAt',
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
