import type { INodeProperties } from 'n8n-workflow';

import { limitArrayResponse, paginateAll } from './pagination';

const uuidRegex = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';

const idMode = (entity: string) => ({
	displayName: 'By ID',
	name: 'id',
	type: 'string' as const,
	placeholder: 'e.g. 0b9d4f3e-5c1a-4f7e-9a63-2f8f1d6c7b21',
	validation: [
		{
			type: 'regex' as const,
			properties: {
				regex: `^${uuidRegex}$`,
				errorMessage: `Not a valid ${entity} ID`,
			},
		},
	],
});

export const agentSelect: Omit<INodeProperties, 'displayOptions'> = {
	displayName: 'Agent',
	name: 'agentId',
	type: 'resourceLocator',
	default: { mode: 'list', value: '' },
	required: true,
	modes: [
		{
			displayName: 'From List',
			name: 'list',
			type: 'list',
			typeOptions: { searchListMethod: 'searchAgents', searchable: true },
		},
		idMode('agent'),
	],
};

export const phoneNumberSelect: Omit<INodeProperties, 'displayOptions'> = {
	displayName: 'Phone Number',
	name: 'phoneNumberId',
	type: 'resourceLocator',
	default: { mode: 'list', value: '' },
	required: true,
	modes: [
		{
			displayName: 'From List',
			name: 'list',
			type: 'list',
			typeOptions: { searchListMethod: 'searchPhoneNumbers', searchable: true },
		},
		idMode('phone number'),
	],
};

export function returnAllOrLimit(
	resource: string,
	operation: string,
	options: { paginated: boolean },
): INodeProperties[] {
	const show = { resource: [resource], operation: [operation] };

	return [
		{
			displayName: 'Return All',
			name: 'returnAll',
			type: 'boolean',
			displayOptions: { show },
			default: false,
			description: 'Whether to return all results or only up to a given limit',
			routing: options.paginated
				? {
						send: {
							paginate: '={{ $value }}',
							type: 'query',
							property: 'pageSize',
							value: '={{ $value ? undefined : $parameter.limit }}',
						},
						operations: { pagination: paginateAll },
					}
				: undefined,
		},
		{
			displayName: 'Limit',
			name: 'limit',
			type: 'number',
			displayOptions: { show: { ...show, returnAll: [false] } },
			typeOptions: { minValue: 1, maxValue: 100 },
			default: 50,
			description: 'Max number of results to return',
			routing: options.paginated
				? undefined
				: {
						output: {
							postReceive: [limitArrayResponse],
						},
					},
		},
	];
}
