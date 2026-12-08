# @phoneflow/n8n-nodes-phoneflow

This is an n8n community node. It lets you use [Phoneflow](https://getphoneflow.com) in your n8n workflows.

Phoneflow is a platform to build voice agents by connecting nodes on a visual canvas, deploy them to handle inbound and outbound phone calls, and monitor every call with full transcript and recording.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/n8n-community-license/) workflow automation platform.

[Installation](#installation)
[Operations](#operations)
[Credentials](#credentials)
[Compatibility](#compatibility)
[Usage](#usage)
[Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation. The package name is `@phoneflow/n8n-nodes-phoneflow`.

## Operations

### Phoneflow node

| Resource | Operation | Description |
| --- | --- | --- |
| Call | Place | Call a phone number with an agent, with dynamic variables and metadata |
| Call | Get | Get a call with its transcript and extraction results |
| Call | Get Many | List calls, filtered by agent, status, direction, date and more |
| Call | Get Recording | Download the audio recording as a binary file |
| Call | End | Hang up a call in progress |
| Batch Call | Create | Call up to 500 numbers with an agent, right away or at a scheduled time |
| Batch Call | Get / Get Many | Read your batch calls |
| Agent | Create / Update / Delete | Manage agents. Config is the agent's flow as JSON, as returned by Get. |
| Agent | Publish | Save the draft config as a new version |
| Agent | Get / Get Many | Read your agents |
| Agent | Get Version / Get Many Versions | Read published versions |
| Phone Number | Add / Update / Delete | Manage numbers, for example switch which agent answers |
| Phone Number | Get / Get Many | Read your phone numbers |
| Call Extraction | Create / Update / Delete | Define values to extract from every call's transcript |
| Call Extraction | Get / Get Many | Read your call extractions |
| Knowledge Base Document | Upload / Download | Send a binary file to the knowledge base, or get it back |
| Knowledge Base Document | Get / Get Many / Delete | Manage documents and check their indexing status |
| Contact | Get / Get Many | Read contacts, or find one by phone number or external ID |

The node can also be used as a tool by the n8n AI Agent, for example to place a call.

### Phoneflow Trigger node

Starts a workflow when one of these events happens:

| Event | When |
| --- | --- |
| Call Started | A call was answered or placed |
| Call Ended | A call finished, including outbound calls nobody answered |
| Call Extraction Completed | The agent's call extractions finished running over the transcript |

You can limit the trigger to some agents. Each event has the shape `{ id, type, createdAt, data }`, where `data` is the full call: transcript, extraction results, variables and the metadata you set when placing it.

When you activate the workflow, the trigger registers a webhook in Phoneflow named `n8n: <workflow name>`, and deletes it when you deactivate the workflow. Every delivery is checked against its [Standard Webhooks](https://www.standardwebhooks.com/) signature, and unsigned requests are rejected.

## Credentials

1. In Phoneflow, go to **Settings > API keys** and create a key. Give it only the permissions the workflows need:
   - **Calls**: read, and create to place, end and batch calls
   - **Agents**, **Phone numbers**, **Call extractions**, **Knowledge base**: read, plus create, update or delete for the operations that change them
   - **Contacts**: read
   - **Webhooks**: read, create and delete, for the Phoneflow Trigger
2. In n8n, create a **Phoneflow API** credential and paste the key, which starts with `pf_`.

Leave **Base URL** as is unless you use a self-hosted or local Phoneflow API.

## Compatibility

Needs n8n 2.46.1 or later.

## Usage

**Call new leads.** Start from a form, CRM or sheet trigger, then use **Call > Place**. Pass the lead's name as a dynamic variable (for example `first_name`) and your own lead ID as metadata (for example `lead_id`).

**Act on call results.** Use the **Phoneflow Trigger** with **Call Extraction Completed**. The `metadata` you set when placing the call comes back in the event, so you can update the right CRM record with the extracted values in `data.extractionResults`.

**Call a list.** Use **Batch Call > Create** with an expression that maps the input items into recipients, for example `{{ $input.all().map(item => ({ toNumber: item.json.phone, variables: { first_name: item.json.name } })) }}`, and turn on **Execute Once** in the node settings so all items become one batch call.

**Keep the knowledge base in sync.** Download files from Google Drive, Notion or a website, then use **Knowledge Base Document > Upload**. Supported types include PDF, Word, PowerPoint, Excel, CSV, Markdown and text, up to 50 MB.

## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
* [Phoneflow API reference](https://api.getphoneflow.com/v1/docs)

## License

[MIT](LICENSE.md)
