import type { IDataObject, IExecuteSingleFunctions, IHttpRequestOptions } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import { phoneflowApiRequest } from './transport';
import type { PhoneflowCallExtraction } from './types';

type KeyValueCollection = { values?: Array<{ key: string; value: string }> };

function toRecord(collection: KeyValueCollection | undefined): Record<string, string> | undefined {
	const entries = (collection?.values ?? []).filter(({ key }) => key.trim() !== '');
	if (entries.length === 0) {
		return undefined;
	}
	return Object.fromEntries(entries.map(({ key, value }) => [key.trim(), String(value ?? '')]));
}

export async function buildCallBody(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const body = (requestOptions.body ?? {}) as IDataObject;

	const variables = toRecord(this.getNodeParameter('variables', {}) as KeyValueCollection);
	if (variables) {
		body.variables = variables;
	}

	const options = this.getNodeParameter('options', {}) as { metadata?: KeyValueCollection };
	const metadata = toRecord(options.metadata);
	if (metadata) {
		body.metadata = metadata;
	}

	requestOptions.body = body;
	return requestOptions;
}

type ExtractionValueFields = {
	valueType?: 'boolean' | 'string' | 'number';
	choices?: string;
	minimum?: number;
	maximum?: number;
};

function buildExtractionSchema(fields: ExtractionValueFields): IDataObject | undefined {
	switch (fields.valueType) {
		case 'boolean':
			return { type: 'boolean' };
		case 'string':
			return {
				type: 'string',
				choices: (fields.choices ?? '')
					.split(',')
					.map((choice) => choice.trim())
					.filter(Boolean),
			};
		case 'number': {
			const schema: IDataObject = { type: 'number' };
			if (typeof fields.minimum === 'number') schema.minimum = fields.minimum;
			if (typeof fields.maximum === 'number') schema.maximum = fields.maximum;
			return schema;
		}
		default:
			return undefined;
	}
}

function extractValueFields(source: IDataObject): ExtractionValueFields {
	return {
		valueType: source.valueType as ExtractionValueFields['valueType'],
		choices: source.choices as string | undefined,
		minimum: source.minimum as number | undefined,
		maximum: source.maximum as number | undefined,
	};
}

export async function buildCallExtractionBody(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const additional = this.getNodeParameter('additionalFields', {}) as IDataObject;
	const body: IDataObject = {
		name: this.getNodeParameter('name') as string,
		description: this.getNodeParameter('description') as string,
		schema: buildExtractionSchema({
			...extractValueFields(additional),
			valueType: this.getNodeParameter('valueType') as ExtractionValueFields['valueType'],
		}),
		agentIds: this.getNodeParameter('agentIds', []) as string[],
	};
	if (additional.model) {
		body.model = additional.model;
	}
	requestOptions.body = body;
	return requestOptions;
}

export async function buildCallExtractionUpdateBody(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	// PUT /call-extractions/{id} replaces every field, agents included, and the API
	// has no partial update. Fetch the current extraction so fields the user left
	// out of "Update Fields" keep their values instead of being reset.
	const id = this.getNodeParameter('callExtractionId') as string;
	const current = await (phoneflowApiRequest<PhoneflowCallExtraction>).call(
		this,
		'GET',
		`/call-extractions/${encodeURIComponent(id)}`,
	);

	const updates = this.getNodeParameter('updateFields', {}) as IDataObject;
	const valueFields = extractValueFields(updates);
	const currentSchema = current.schema;
	const schema =
		buildExtractionSchema({
			...extractValueFields({
				valueType: currentSchema.type,
				choices: Array.isArray(currentSchema.choices)
					? (currentSchema.choices as string[]).join(',')
					: undefined,
				minimum: currentSchema.minimum,
				maximum: currentSchema.maximum,
			}),
			...Object.fromEntries(Object.entries(valueFields).filter(([, value]) => value !== undefined)),
		}) ?? currentSchema;

	requestOptions.body = {
		name: (updates.name as string | undefined) ?? current.name,
		description: (updates.description as string | undefined) ?? current.description,
		model: (updates.model as string | undefined) ?? current.model,
		schema,
		agentIds:
			(updates.agentIds as string[] | undefined) ?? current.agents.map(({ agentId }) => agentId),
	};
	return requestOptions;
}

export async function buildBatchCallRecipients(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const raw = this.getNodeParameter('recipients') as unknown;
	let recipients: unknown;
	try {
		recipients = typeof raw === 'string' ? JSON.parse(raw) : raw;
	} catch {
		throw new NodeOperationError(this.getNode(), 'Recipients is not valid JSON');
	}
	if (!Array.isArray(recipients)) {
		throw new NodeOperationError(
			this.getNode(),
			'Recipients must be an array like [{ "toNumber": "+14155550188" }]',
		);
	}

	const body = (requestOptions.body ?? {}) as IDataObject;
	body.recipients = recipients.map((recipient: IDataObject) => {
		const entry: IDataObject = {
			toNumber: String(recipient.toNumber ?? '').replace(/[\s()-]/g, ''),
		};
		if (recipient.variables && typeof recipient.variables === 'object') {
			entry.variables = Object.fromEntries(
				Object.entries(recipient.variables as IDataObject).map(([key, value]) => [
					key,
					String(value ?? ''),
				]),
			);
		}
		return entry;
	});
	requestOptions.body = body;
	return requestOptions;
}

export async function omitEmptyJsonBody(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const body = requestOptions.body as IDataObject | undefined;
	if (!body || Object.keys(body).length === 0) {
		const headers = { ...(requestOptions.headers ?? {}) };
		delete headers['Content-Type'];
		return { ...requestOptions, headers, body: undefined };
	}
	return requestOptions;
}
