---
name: ho-board
description: >-
  Conventions for the board, the user's todo list in a GitHub project shared with agents. Use only when the user explicitly mentions "ho-board" or "ho board", such as to put something on it or check it.
---

# Board

The board is the user's todo list, kept in a GitHub project. An item is an issue, a PR, or a draft issue, which lives only in the project and has a title and a Markdown body.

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
