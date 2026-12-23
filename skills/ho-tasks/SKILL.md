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

## Prefill

New items come from unread GitHub notifications that involve the user:

```bash
gh api --paginate 'notifications?participating=true' --jq '.[] | [.id, .reason, .subject.type, .subject.title, (.subject.url // "" | sub("api.github.com/repos/"; "github.com/") | sub("/pulls/"; "/pull/"))] | @tsv'
```

Add the issues and PRs without a status, and leave items that are already in the project as they are. When the user does not want one, delete it and mark its notification as read, so the next prefill does not add it again.
