import type { ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';

import { phoneflowApiRequest } from '../shared/transport';
import type { PhoneflowAgentVersion } from '../shared/types';

const AGENT_PARAMETER_PATHS = ['agentId', 'additionalFields.agentId', 'updateFields.agentId'];

export async function getAgentVersions(
	this: ILoadOptionsFunctions,
): Promise<INodePropertyOptions[]> {
	const agentId = AGENT_PARAMETER_PATHS.map((path) => {
		try {
			return this.getCurrentNodeParameter(path, { extractValue: true });
		} catch {
			return undefined;
		}
	}).find((value): value is string => typeof value === 'string' && value !== '');

	const draft: INodePropertyOptions = {
		name: 'Draft (Latest Changes)',
		value: '',
		description: 'Run the current draft config of the agent',
	};

	if (!agentId) {
		return [draft];
	}

	const versions = await (phoneflowApiRequest<PhoneflowAgentVersion[]>).call(
		this,
		'GET',
		`/agents/${encodeURIComponent(agentId)}/versions`,
	);

	return [
		draft,
		...versions.map((version) => ({
			name: version.name ? `v${version.number} – ${version.name}` : `v${version.number}`,
			value: version.id,
			description: `Published ${version.publishedAt}`,
		})),
	];
}
