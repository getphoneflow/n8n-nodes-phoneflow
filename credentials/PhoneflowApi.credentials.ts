import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class PhoneflowApi implements ICredentialType {
	name = 'phoneflowApi';

	displayName = 'Phoneflow API';

	icon: Icon = {
		light: 'file:../nodes/Phoneflow/phoneflow.svg',
		dark: 'file:../nodes/Phoneflow/phoneflow.dark.svg',
	};

	documentationUrl = 'https://github.com/getphoneflow/n8n-nodes-phoneflow?tab=readme-ov-file#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description:
				'Organization API key starting with <code>pf_</code>. Create it in Phoneflow under Settings > API keys.',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://api.getphoneflow.com',
			description: 'Change only to use a self-hosted or local Phoneflow API',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-api-key': '={{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}/v1',
			url: '/me',
		},
	};
}
