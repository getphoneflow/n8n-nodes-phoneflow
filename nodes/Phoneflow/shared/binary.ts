import type {
	IDataObject,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	IN8nHttpFullResponse,
	INodeExecutionData,
} from 'n8n-workflow';

function fileNameFromHeaders(headers: IDataObject): string | undefined {
	const disposition = headers['content-disposition'];
	if (typeof disposition !== 'string') {
		return undefined;
	}
	return /filename="?([^";]+)"?/i.exec(disposition)?.[1];
}

export async function toBinaryItem(
	this: IExecuteSingleFunctions,
	_items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	const propertyName = this.getNodeParameter('binaryPropertyName', 'data') as string;
	const headers = response.headers as IDataObject;
	const mimeType = (headers['content-type'] as string | undefined)?.split(';')[0];
	const callId = this.getNodeParameter('callId', '') as string;
	const fileName = fileNameFromHeaders(headers) ?? (callId ? `call-${callId}.mp4` : 'file');

	const binary = await this.helpers.prepareBinaryData(
		Buffer.from(response.body as ArrayBuffer),
		fileName,
		mimeType,
	);

	return [
		{
			json: { fileName: binary.fileName, mimeType: binary.mimeType, fileSize: binary.fileSize },
			binary: { [propertyName]: binary },
		},
	];
}

export async function sendBinaryAsFile(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const propertyName = this.getNodeParameter('binaryPropertyName', 'data') as string;
	const binary = this.helpers.assertBinaryData(propertyName);
	const buffer = await this.helpers.getBinaryDataBuffer(propertyName);

	const form = new FormData();
	form.append(
		'file',
		new Blob([new Uint8Array(buffer)], { type: binary.mimeType }),
		binary.fileName ?? 'file',
	);

	const headers = { ...(requestOptions.headers ?? {}) };
	delete headers['Content-Type'];

	return { ...requestOptions, headers, body: form };
}
