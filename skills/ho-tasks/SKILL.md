---
name: ho-tasks
description: >-
  Read and update the user's task list, a private GitHub project shared by the user and all agent sessions, and start work from it. Use only when the user explicitly invokes "ho-tasks".
---

# Tasks

The task list is a GitHub project that holds any task, work or personal, with or without a GitHub link. The user edits it on GitHub, and agents edit it with [`ghp`](https://github.com/hi-ogawa/ghp), whose `--help` covers the commands. If `ghp status` shows no project, ask the user for its URL.

## Rules

- **Change the list only for what the user asked in this invocation.** Do not keep it updated on your own later in the session.
- **Status records a decision, and the user makes it.** Add an item without a status, unless the user gave one, so that it shows as new until they decide.

  | Status | Meaning |
  | --- | --- |
  | No status | New, not decided yet |
  | Backlog | Decided: not now |
  | Ready | Decided: soon |
  | In progress | Being worked on, by the user or a session |
  | In review | Someone else acts next, such as a reviewer or an issue's reporter |
  | Done | Finished |

- **The order of the items is the priority.** The first Ready item is next. The order belongs to the whole project, not to one status.
- **Every item has an area, Work or Personal.** When it is unclear, leave it empty, because the work views also show items without an area.
- **An item without a link has a title that starts with a verb,** so the list says what to do. Details go in the body.

## What's next

When the user asks what is next, or invokes this skill without a request, refresh the list and propose one task.

1. Move finished work to Done. The filter `is:closed -status:Done` finds it, and it matches merged PRs too.

2. Add the issues and PRs from unread notifications that involve the user.

   ```bash
   gh api --paginate 'notifications?participating=true' --jq '.[] | [.id, .reason, .subject.type, .subject.title, (.subject.url // "" | sub("api.github.com/repos/"; "github.com/") | sub("/pulls/"; "/pull/"))] | @tsv'
   ```

   Adding a URL that is already in the project returns the existing item. Add without an area, and set the area only when the item turns out to be new, so the user's own choices stay. If the item is already Done, mention it in the answer, because something new happened on it.

   Other types, such as discussions and security advisories, cannot be project items, so mention them in the answer. Do not mark notifications as read.

3. Answer with the new items, then the top Ready items, then one proposal with its reason. The user's order decides, so propose something else only for a concrete reason, such as a deadline or a person who is blocked. Consider both areas, because GitHub shows them in separate views. Mention what moved to Done in one line.

When the user drops a new item, delete it and mark its notification as read, because the next refresh would add it again.

```bash
gh api -X PATCH notifications/threads/<notification-id>
```

## Start

Start a task only when the user picks it.

1. Look for a session that already works on it, by its link or title, in the session list and in any `ho-orchestrate` status file. Continue that session if there is one.
2. Otherwise start a session in the local clone of the task's repository, and ask before cloning a missing one. Give it the link, or the title and body when there is no link, and what the user said about the task. The brief follows `ho-orchestrate`.
3. Move the item to In progress.

When this harness cannot start sessions, do the task in this session.
