import { createHmac, timingSafeEqual } from 'crypto';
import {
	NodeConnectionTypes,
	type IDataObject,
	type IHookFunctions,
	type INodeType,
	type INodeTypeDescription,
	type IWebhookFunctions,
	type IWebhookResponseData,
} from 'n8n-workflow';

import { getAgents } from '../Phoneflow/loadOptions/getAgents';
import { phoneflowApiRequest, phoneflowApiRequestOrNull } from '../Phoneflow/shared/transport';
import type {
	PhoneflowCreatedWebhook,
	PhoneflowWebhook,
	PhoneflowWebhookEventType,
} from '../Phoneflow/shared/types';

const SIGNATURE_TOLERANCE_SECONDS = 5 * 60;

type WebhookStaticData = {
	webhookId?: string;
	webhookSecret?: string;
};

function sameSet(a: string[], b: string[]) {
	const setB = new Set(b);
	return a.length === setB.size && a.every((value) => setB.has(value));
}

function isValidSignature(secret: string, headers: IDataObject, rawBody: Buffer | string): boolean {
	const id = headers['webhook-id'];
	const timestamp = headers['webhook-timestamp'];
	const signatures = headers['webhook-signature'];
	if (typeof id !== 'string' || typeof timestamp !== 'string' || typeof signatures !== 'string') {
		return false;
	}

	const sentAt = Number(timestamp);
	if (
		!Number.isFinite(sentAt) ||
		Math.abs(Date.now() / 1000 - sentAt) > SIGNATURE_TOLERANCE_SECONDS
	) {
		return false;
	}

	const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
	const expected = createHmac('sha256', key)
		.update(`${id}.${timestamp}.${rawBody.toString()}`)
		.digest();

	return signatures.split(' ').some((entry) => {
		const [version, signature] = entry.split(',');
		if (version !== 'v1' || !signature) {
			return false;
		}
		const received = Buffer.from(signature, 'base64');
		return received.length === expected.length && timingSafeEqual(received, expected);
	});
}

export class PhoneflowTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Phoneflow Trigger',
		name: 'phoneflowTrigger',
		icon: {
			light: 'file:../Phoneflow/phoneflow.svg',
			dark: 'file:../Phoneflow/phoneflow.dark.svg',
		},
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["events"].join(", ")}}',
		description: 'Starts the workflow when a Phoneflow call starts, ends or has its data extracted',
		defaults: {
			name: 'Phoneflow Trigger',
		},
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'phoneflowApi', required: true }],
		webhooks: [
			{
				name: 'default',
				httpMethod: 'POST',
				responseMode: 'onReceived',
				path: 'webhook',
			},
		],
		properties: [
			{
				displayName: 'Events',
				name: 'events',
				type: 'multiOptions',
				required: true,
				options: [
					{
						name: 'Call Ended',
						value: 'call.ended',
						description: 'A call finished, including outbound calls nobody answered',
					},
					{
						name: 'Call Extraction Completed',
						value: 'call.extraction_completed',
						description: "The agent's call extractions finished running over the transcript",
					},
					{
						name: 'Call Started',
						value: 'call.started',
						description: 'A call was answered or placed',
					},
				],
				default: ['call.ended'],
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				options: [
					{
						displayName: 'Agent Names or IDs',
						name: 'agentIds',
						type: 'multiOptions',
						typeOptions: { loadOptionsMethod: 'getAgents' },
						default: [],
						description:
							'Only calls of these agents. Leave empty for all agents. Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
					},
				],
			},
		],
	};

	methods = {
		loadOptions: {
			getAgents,
		},
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const staticData = this.getWorkflowStaticData('node') as WebhookStaticData;
				if (!staticData.webhookId || !staticData.webhookSecret) {
					return false;
				}

				const webhook = await (phoneflowApiRequestOrNull<PhoneflowWebhook>).call(
					this,
					'GET',
					`/webhooks/${encodeURIComponent(staticData.webhookId)}`,
				);
				if (!webhook) {
					delete staticData.webhookId;
					delete staticData.webhookSecret;
					return false;
				}

				const events = this.getNodeParameter('events') as string[];
				const agentIds = this.getNodeParameter('options.agentIds', []) as string[];

				return (
					webhook.enabled &&
					webhook.url === this.getNodeWebhookUrl('default') &&
					sameSet(webhook.events, events) &&
					sameSet(webhook.agentIds ?? [], agentIds)
				);
			},

			async create(this: IHookFunctions): Promise<boolean> {
				const staticData = this.getWorkflowStaticData('node') as WebhookStaticData;
				const url = this.getNodeWebhookUrl('default') as string;
				const events = this.getNodeParameter('events') as PhoneflowWebhookEventType[];
				const agentIds = this.getNodeParameter('options.agentIds', []) as string[];

				// Remove webhooks left behind for this URL (an outdated config, or a
				// previous registration whose secret was lost) so events are not sent twice.
				const existing = await (phoneflowApiRequest<PhoneflowWebhook[]>).call(
					this,
					'GET',
					'/webhooks',
				);
				for (const webhook of existing) {
					if (webhook.url === url || webhook.id === staticData.webhookId) {
						await phoneflowApiRequest.call(
							this,
							'DELETE',
							`/webhooks/${encodeURIComponent(webhook.id)}`,
						);
					}
				}

				const { name: workflowName, id: workflowId } = this.getWorkflow();
				const name = `n8n: ${workflowName ?? workflowId ?? 'workflow'}`.slice(0, 255);

				const webhook = await (phoneflowApiRequest<PhoneflowCreatedWebhook>).call(
					this,
					'POST',
					'/webhooks',
					{
						name,
						url,
						events,
						agentIds: agentIds.length ? agentIds : null,
					},
				);

				staticData.webhookId = webhook.id;
				staticData.webhookSecret = webhook.secret;
				return true;
			},

			async delete(this: IHookFunctions): Promise<boolean> {
				const staticData = this.getWorkflowStaticData('node') as WebhookStaticData;
				if (staticData.webhookId) {
					await phoneflowApiRequestOrNull.call(
						this,
						'DELETE',
						`/webhooks/${encodeURIComponent(staticData.webhookId)}`,
					);
				}

				delete staticData.webhookId;
				delete staticData.webhookSecret;
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const staticData = this.getWorkflowStaticData('node') as WebhookStaticData;
		const request = this.getRequestObject();

		if (
			!staticData.webhookSecret ||
			!isValidSignature(
				staticData.webhookSecret,
				this.getHeaderData() as IDataObject,
				request.rawBody ?? JSON.stringify(request.body),
			)
		) {
			const response = this.getResponseObject();
			response.status(401).send('Invalid webhook signature').end();
			return { noWebhookResponse: true };
		}

		return {
			workflowData: [this.helpers.returnJsonArray(this.getBodyData())],
		};
	}
}
