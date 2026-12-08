import type {
	IDataObject,
	IExecuteSingleFunctions,
	IHookFunctions,
	IHttpRequestMethods,
	ILoadOptionsFunctions,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';

type PhoneflowContext = IHookFunctions | ILoadOptionsFunctions | IExecuteSingleFunctions;

async function request<T>(
	this: PhoneflowContext,
	method: IHttpRequestMethods,
	path: string,
	body: IDataObject | undefined,
	allowNotFound: boolean,
): Promise<T | null> {
	const { baseUrl } = await this.getCredentials<{ baseUrl: string }>('phoneflowApi');
	try {
		return (await this.helpers.httpRequestWithAuthentication.call(this, 'phoneflowApi', {
			method,
			url: `${baseUrl}/v1${path}`,
			body,
			json: true,
		})) as T;
	} catch (error) {
		const apiError = new NodeApiError(this.getNode(), error as JsonObject);
		if (allowNotFound && apiError.httpCode === '404') {
			return null;
		}
		throw apiError;
	}
}

export async function phoneflowApiRequest<T = IDataObject>(
	this: PhoneflowContext,
	method: IHttpRequestMethods,
	path: string,
	body?: IDataObject,
): Promise<T> {
	return (await (request<T>).call(this, method, path, body, false)) as T;
}

export async function phoneflowApiRequestOrNull<T = IDataObject>(
	this: PhoneflowContext,
	method: IHttpRequestMethods,
	path: string,
): Promise<T | null> {
	return await (request<T>).call(this, method, path, undefined, true);
}
