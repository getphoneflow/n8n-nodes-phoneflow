import type {
	DeclarativeRestApiSettings,
	IDataObject,
	IExecutePaginationFunctions,
	IExecuteSingleFunctions,
	INodeExecutionData,
} from 'n8n-workflow';

const PAGE_SIZE = 100;

export async function paginateAll(
	this: IExecutePaginationFunctions,
	resultOptions: DeclarativeRestApiSettings.ResultOptions,
): Promise<INodeExecutionData[]> {
	const results: INodeExecutionData[] = [];
	const qs: IDataObject = { ...(resultOptions.options.qs ?? {}), pageSize: PAGE_SIZE };

	for (let page = 1; ; page++) {
		resultOptions.options.qs = { ...qs, page };
		const items = await this.makeRoutingRequest(resultOptions);
		results.push(...items);
		if (items.length < PAGE_SIZE) {
			return results;
		}
	}
}

export async function limitArrayResponse(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
	const limit = this.getNodeParameter('limit', 50) as number;
	const split = items.flatMap((item) =>
		Array.isArray(item.json) ? (item.json as IDataObject[]).map((json) => ({ json })) : [item],
	);
	return split.slice(0, limit);
}
