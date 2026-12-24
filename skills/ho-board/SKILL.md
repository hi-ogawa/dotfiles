---
name: ho-board
description: >-
  Conventions for the board, the user's todo list in a GitHub project shared with agents. Use only when the user explicitly mentions "ho-board" or "ho board", such as to put something on it or check it.
---

# Board

The board is the user's todo list, kept in a GitHub project. An item is an issue, a PR, or a draft item.

Use [`ghp`](https://github.com/hi-ogawa/ghp) to read and edit it. `ghp status` shows the configured project, and `ghp --help` lists the commands.

## Local conventions

The board's own conventions, such as what each Status means and which fields label an item, live in `references/local.md` next to this file. It is gitignored and kept per machine, so read it when it exists. Without it, go by the project's fields and their options.

Which part of the board to read or label, such as an area, comes from what the user asks.

## Adding items

New items have no status by default.

Items can come from anywhere, such as the user, an agent, or a GitHub search. One handy source is unread GitHub notifications that involve the user:

```bash
gh api --paginate 'notifications?participating=true' --jq '.[] | [.id, .reason, .subject.type, .subject.title, (.subject.url // "" | sub("api.github.com/repos/"; "github.com/") | sub("/pulls/"; "/pull/"))] | @tsv'
```
