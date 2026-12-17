# Changelog

## 0.1.3

- New Phoneflow logo for the Phoneflow node, the Phoneflow Trigger node and the Phoneflow API credential.

## 0.1.2

- Phoneflow Trigger node: the agent filter moved to **Options → Agent Names or IDs**. Triggers that filtered by agent in 0.1.x need the agents selected again.
- Codex files use the scoped package name in their node IDs.

## 0.1.1

- Smaller package: the TypeScript build cache is no longer published.
- Publishing runs on Node 24 versions of the GitHub Actions and through npm Trusted Publishing.

## 0.1.0

- Phoneflow node:
  - Calls: place, get, list (with filters), end, download recording.
  - Batch calls: create, get, list.
  - Agents: create, update, delete, publish, get, list, get versions.
  - Phone numbers: add, update, delete, get, list.
  - Call extractions: create, update, delete, get, list.
  - Knowledge base documents: upload, download, get, list, delete.
  - Contacts: get, list.
- Phoneflow Trigger node: call started, call ended and call extraction completed events, with signature verification.
