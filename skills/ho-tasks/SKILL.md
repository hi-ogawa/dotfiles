---
name: ho-tasks
description: >-
  Read and update the user's task list, a private GitHub project shared by the user and all agent sessions, and start work from it. Use only when the user explicitly invokes "ho-tasks".
---

# Tasks

The task list is a GitHub project with all of the user's tasks, work and personal, with or without a GitHub link. Edit it with [`ghp`](https://github.com/hi-ogawa/ghp), whose `--help` covers the commands. If `ghp status` shows no project, ask the user for its URL.

## Design

The user makes the choices, and agents do the bookkeeping.

- **Choices:** whether a task is for now (Ready) or not (Backlog), what order tasks come in, and when one starts. Agents suggest these, and record what the user says.
- **Bookkeeping:** bringing in new items from GitHub, moving a started task to In progress, and moving a finished one to Done.

A new item has no status, which tells the user that it still needs a choice. In review covers any task where someone else acts next, such as an issue waiting for its reporter.

Items are listed in priority order, so the first Ready item is the next task.

Bookkeeping happens only when the user invokes this skill, so the list can be behind GitHub in between.

Each item has an area, Work or Personal, and the user has separate views for them. The work views also show items without an area, so leave it empty when it is unclear.

## What's next

When the user asks what is next, or invokes this skill without a request, refresh the list and propose one task.

1. Move finished work to Done. The filter `is:closed -status:Done` finds it, and it matches merged PRs too.

2. Add the issues and PRs from unread notifications that involve the user.

   ```bash
   gh api --paginate 'notifications?participating=true' --jq '.[] | [.id, .reason, .subject.type, .subject.title, (.subject.url // "" | sub("api.github.com/repos/"; "github.com/") | sub("/pulls/"; "/pull/"))] | @tsv'
   ```

   Adding a URL that is already in the project returns the existing item. Add without an area, and set the area only when the item turns out to be new, so the user's own choices stay. If the item is already Done, mention it in the answer, because something new happened on it.

   Other types, such as discussions and security advisories, cannot be project items, so mention them in the answer. Do not mark notifications as read.

3. Answer with the new items, then the top Ready items, then one proposal with its reason. Propose the first Ready item unless something else is more urgent, such as a deadline or a person who is blocked. Consider both areas, because the user sees them in separate views. Mention what moved to Done in one line.

When the user drops a new item, delete it and mark its notification as read, because the next refresh would add it again.

```bash
gh api -X PATCH notifications/threads/<notification-id>
```

## Start

When the user picks a task:

1. Look for a session that already works on it, by its link or title, in the session list and in any `ho-orchestrate` status file. Continue that session if there is one.
2. Otherwise start a session in the local clone of the task's repository, and ask before cloning a missing one. Give it the link, or the title and body when there is no link, and what the user said about the task. The brief follows `ho-orchestrate`.
3. Move the item to In progress.

When this harness cannot start sessions, do the task in this session.
