import type { ILoadOptionsFunctions, INodeListSearchResult } from 'n8n-workflow';

import { phoneflowApiRequest } from '../shared/transport';
import type { PhoneflowPhoneNumber } from '../shared/types';

export async function searchPhoneNumbers(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const phoneNumbers = await (phoneflowApiRequest<PhoneflowPhoneNumber[]>).call(
		this,
		'GET',
		'/phone-numbers',
	);
	const query = filter?.toLowerCase() ?? '';

	return {
		results: phoneNumbers
			.filter((phoneNumber) => phoneNumber.number.toLowerCase().includes(query))
			.map((phoneNumber) => ({
				name: phoneNumber.sipAddress ? phoneNumber.number : `${phoneNumber.number} (inbound only)`,
				value: phoneNumber.id,
			})),
	};
}
