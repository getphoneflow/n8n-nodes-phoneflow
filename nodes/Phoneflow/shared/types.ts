import type { IDataObject } from 'n8n-workflow';

export type PhoneflowAgent = {
	id: string;
	name: string;
	createdAt: string;
	updatedAt: string;
};

export type PhoneflowAgentVersion = {
	id: string;
	agentId: string;
	number: number;
	name: string | null;
	publishedAt: string;
};

export type PhoneflowPhoneNumber = {
	id: string;
	number: string;
	sipAddress: string | null;
	agentId: string | null;
};

export type PhoneflowCallExtraction = {
	id: string;
	name: string;
	description: string;
	model: string;
	schema: IDataObject;
	agents: Array<{ agentId: string }>;
};

export const webhookEventTypes = [
	'call.started',
	'call.ended',
	'call.extraction_completed',
] as const;

export type PhoneflowWebhookEventType = (typeof webhookEventTypes)[number];

export type PhoneflowWebhook = {
	id: string;
	name: string;
	url: string;
	events: PhoneflowWebhookEventType[];
	agentIds: string[] | null;
	enabled: boolean;
};

export type PhoneflowCreatedWebhook = PhoneflowWebhook & { secret: string };
