import type { ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';

import { phoneflowApiRequest } from '../shared/transport';
import type { PhoneflowAgent } from '../shared/types';

export async function getAgents(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const agents = await (phoneflowApiRequest<PhoneflowAgent[]>).call(this, 'GET', '/agents');
	return agents.map((agent) => ({ name: agent.name, value: agent.id }));
}
