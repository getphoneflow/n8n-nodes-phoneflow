import type { ILoadOptionsFunctions, INodeListSearchResult } from 'n8n-workflow';

import { phoneflowApiRequest } from '../shared/transport';
import type { PhoneflowAgent } from '../shared/types';

export async function searchAgents(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const agents = await (phoneflowApiRequest<PhoneflowAgent[]>).call(this, 'GET', '/agents');
	const query = filter?.toLowerCase() ?? '';

	return {
		results: agents
			.filter((agent) => agent.name.toLowerCase().includes(query))
			.map((agent) => ({ name: agent.name, value: agent.id })),
	};
}
