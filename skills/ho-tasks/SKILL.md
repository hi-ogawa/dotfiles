---
name: ho-tasks
description: >-
  Conventions for the user's todo list, a GitHub project shared with agents. Use only when the user explicitly invokes "ho-tasks".
---

# Tasks

The user's todo list is a GitHub project. An item is an issue, a PR, or plain text.

Use [`ghp`](https://github.com/hi-ogawa/ghp) to read and edit it. `ghp status` shows the configured project, and `ghp --help` lists the commands.

## Buckets

Status is the bucket:

| Status | Meaning |
| --- | --- |
| No status | New, not sorted yet |
| Backlog | Not now |
| Ready | Soon |
| In progress | Being worked on, by the user or an agent |
| In review | Waiting for someone else, including a reply on an issue |
| Done | Finished, or its issue or PR is closed |

The order within a bucket is the priority.

Area is the label, Work or Personal. Leave it empty when unclear.

## Adding items

Items can come from anywhere, such as the user, an agent, or a GitHub search. One handy source is unread GitHub notifications that involve the user:

```bash
gh api --paginate 'notifications?participating=true' --jq '.[] | [.id, .reason, .subject.type, .subject.title, (.subject.url // "" | sub("api.github.com/repos/"; "github.com/") | sub("/pulls/"; "/pull/"))] | @tsv'
```

An item that an agent finds this way starts without a status, so the user can sort it.
