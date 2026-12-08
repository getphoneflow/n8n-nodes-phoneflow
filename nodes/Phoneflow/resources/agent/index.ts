import type { INodeProperties } from 'n8n-workflow';

import { agentSelect, returnAllOrLimit } from '../../shared/descriptions';
import { omitEmptyJsonBody } from '../../shared/utils';

const showOnlyForAgents = {
	resource: ['agent'],
};

const show = (...operation: string[]) => ({ show: { ...showOnlyForAgents, operation } });

const parseJson = '={{ typeof $value === "string" ? JSON.parse($value) : $value }}';

const agentFor = (operations: string[], url: string): INodeProperties => ({
	...agentSelect,
	displayOptions: show(...operations),
	routing: { request: { url } },
});

export const agentDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showOnlyForAgents },
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create an agent',
				description: 'Create an agent from a conversation flow config',
				routing: { request: { method: 'POST', url: '/agents' } },
			},
			{
				name: 'Delete',
				value: 'delete',
				action: 'Delete an agent',
				description: 'Delete an agent and its versions',
				routing: { request: { method: 'DELETE' } },
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get an agent',
				description: 'Get an agent with its conversation flow config',
				routing: { request: { method: 'GET' } },
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many agents',
				description: 'Get many agents, without their config',
				routing: { request: { method: 'GET', url: '/agents' } },
			},
			{
				name: 'Get Many Versions',
				value: 'getVersions',
				action: 'Get many versions of an agent',
				description: 'Get the published versions of an agent, newest first',
				routing: { request: { method: 'GET' } },
			},
			{
				name: 'Get Version',
				value: 'getVersion',
				action: 'Get an agent version',
				description: 'Get a published version of an agent with its config',
				routing: { request: { method: 'GET' } },
			},
			{
				name: 'Publish',
				value: 'publish',
				action: 'Publish an agent',
				description: 'Save the draft config as a new version',
				routing: {
					request: { method: 'POST' },
					send: { preSend: [omitEmptyJsonBody] },
				},
			},
			{
				name: 'Update',
				value: 'update',
				action: 'Update an agent',
				description: 'Rename an agent or replace its draft config',
				routing: { request: { method: 'PATCH', body: {} } },
			},
		],
		default: 'getAll',
	},

	agentFor(['get', 'update', 'delete'], '=/agents/{{ toPathSegment($value) }}'),
	agentFor(['publish'], '=/agents/{{ toPathSegment($value) }}/publish'),
	agentFor(['getVersions'], '=/agents/{{ toPathSegment($value) }}/versions'),
	agentFor(
		['getVersion'],
		'=/agents/{{ toPathSegment($value) }}/versions/{{ toPathSegment($parameter.versionNumber) }}',
	),

	// Create
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. Appointment booking',
		displayOptions: show('create'),
		routing: { send: { type: 'body', property: 'name' } },
	},
	{
		displayName: 'Config (JSON)',
		name: 'config',
		type: 'json',
		required: true,
		default: '',
		description:
			'Conversation flow of the agent: models, prompts, variables, tools, nodes and edges. Copy it from the output of Agent > Get and edit it.',
		displayOptions: show('create'),
		routing: { send: { type: 'body', property: 'config', value: parseJson } },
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
				displayName: 'Config (JSON)',
				name: 'config',
				type: 'json',
				default: '',
				description:
					'Replaces the whole draft config. Copy it from the output of Agent > Get and edit it.',
				routing: { send: { type: 'body', property: 'config', value: parseJson } },
			},
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				default: '',
				routing: { send: { type: 'body', property: 'name' } },
			},
		],
	},

	// Publish
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show('publish'),
		options: [
			{
				displayName: 'Version Description',
				name: 'description',
				type: 'string',
				typeOptions: { rows: 3 },
				default: '',
				description: 'Notes about what changed',
				routing: { send: { type: 'body', property: 'description' } },
			},
			{
				displayName: 'Version Name',
				name: 'name',
				type: 'string',
				default: '',
				placeholder: 'e.g. Holiday hours',
				description: 'Label for the version',
				routing: { send: { type: 'body', property: 'name' } },
			},
		],
	},

	// Get Version
	{
		displayName: 'Version Number',
		name: 'versionNumber',
		type: 'number',
		required: true,
		typeOptions: { minValue: 1 },
		default: 1,
		displayOptions: show('getVersion'),
	},

	...returnAllOrLimit('agent', 'getAll', { paginated: false }),
	...returnAllOrLimit('agent', 'getVersions', { paginated: false }),
];
