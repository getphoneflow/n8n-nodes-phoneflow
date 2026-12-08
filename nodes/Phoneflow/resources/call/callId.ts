import type { INodeProperties } from 'n8n-workflow';

export const callIdDescription: INodeProperties[] = [
	{
		displayName: 'Call ID',
		name: 'callId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 9a1c5e7b-2d4f-4b8a-8e6c-3f0d2a7b9c14',
		description: 'ID of the call, as returned by Place or the trigger',
		displayOptions: { show: { resource: ['call'], operation: ['get', 'end', 'getRecording'] } },
	},
	{
		displayName: 'Put Output File in Field',
		name: 'binaryPropertyName',
		type: 'string',
		required: true,
		default: 'data',
		hint: 'The name of the output binary field to put the recording in',
		displayOptions: { show: { resource: ['call'], operation: ['getRecording'] } },
	},
];
