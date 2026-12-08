import type { INodeProperties } from 'n8n-workflow';

import { callIdDescription } from './callId';
import { callGetAllDescription } from './getAll';
import { callPlaceDescription } from './place';
import { toBinaryItem } from '../../shared/binary';
import { buildCallBody } from '../../shared/utils';

const showOnlyForCalls = {
	resource: ['call'],
};

export const callDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForCalls,
		},
		options: [
			{
				name: 'End',
				value: 'end',
				action: 'End a call',
				description: 'Hang up a call in progress',
				routing: {
					request: {
						method: 'POST',
						url: '=/calls/{{ toPathSegment($parameter.callId) }}/end',
					},
				},
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get a call',
				description: 'Get a call with its transcript and extraction results',
				routing: {
					request: {
						method: 'GET',
						url: '=/calls/{{ toPathSegment($parameter.callId) }}',
					},
				},
			},
			{
				name: 'Get Recording',
				value: 'getRecording',
				action: 'Get a call recording',
				description: 'Download the audio recording of a call as a binary file',
				routing: {
					request: {
						method: 'GET',
						url: '=/calls/{{ toPathSegment($parameter.callId) }}/recording',
						encoding: 'arraybuffer',
						json: false,
						returnFullResponse: true,
					},
					output: { postReceive: [toBinaryItem] },
				},
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many calls',
				description: 'Get many calls, without transcripts',
				routing: {
					request: {
						method: 'GET',
						url: '/calls',
					},
					output: {
						postReceive: [{ type: 'rootProperty', properties: { property: 'items' } }],
					},
				},
			},
			{
				name: 'Place',
				value: 'place',
				action: 'Place an outbound call',
				description: 'Call a phone number with an agent',
				routing: {
					request: {
						method: 'POST',
						url: '/calls',
					},
					send: {
						preSend: [buildCallBody],
					},
				},
			},
		],
		default: 'place',
	},
	...callPlaceDescription,
	...callIdDescription,
	...callGetAllDescription,
];
