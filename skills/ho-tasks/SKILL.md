---
name: ho-tasks
description: >-
  Read and update the user's task list, a private GitHub project shared by the user and all agent sessions, and start work from it. Use only when the user explicitly invokes "ho-tasks".
---

# Tasks

The task list is a GitHub project that holds any task, work or personal, with or without a GitHub link. The user edits it on GitHub, and agents edit it with [`ghp`](https://github.com/hi-ogawa/ghp).

Change the list only for what the user asked in this invocation. Do not keep it updated on your own later in the session.

`ghp status` shows which project is configured. If none is, ask the user for the project URL and run `ghp setup <url>`.

## Shape

Status says where a task is:

| Status | Meaning |
| --- | --- |
| No status | New. The user has not decided about it yet. |
| Backlog | Decided: not now |
| Ready | Decided: soon |
| In progress | Being worked on, by the user or a session |
| In review | Someone else acts next, such as a reviewer or an issue's reporter |
| Done | Finished |

The order of the items is the priority, so the first Ready item is next. The order belongs to the whole project, not to one status. `ghp ls` prints items in that order.

Area is Work or Personal. Set it on every item you add. When it is unclear, leave it empty, because the work views also show items without an area.

## Add

Add an issue or PR by its URL. Add anything else as a short title that starts with a verb, and put links and details in the body.

```bash
ghp add https://github.com/owner/repo/issues/123 --field area=work
ghp add "Book flights" --body "Details" --field area=personal
```

Leave the status empty unless the user gave one. Adding a URL that is already in the project keeps the existing item, so it is safe to repeat.

## What's next

When the user asks what is next, or invokes this skill without a request, refresh the list and propose one task.

1. Move finished work to Done. `is:closed` matches closed issues and both closed and merged PRs.

   ```bash
   ghp ls -q "is:closed -status:Done"
   ghp mv <id> done
   ```

2. Add the issues and PRs from unread notifications that involve the user.

   ```bash
   gh api --paginate 'notifications?participating=true' --jq '.[] | [.id, .reason, .subject.type, .subject.title, (.subject.url // "" | sub("api.github.com/repos/"; "github.com/") | sub("/pulls/"; "/pull/"))] | @tsv'
   ```

   Add each URL without a field, then read the item with the ID that `ghp add` prints:

   ```bash
   ghp add <url>
   ghp show <id>
   ```

   An item with no status and no area is new, so set its area with `ghp edit <id> --field area=work`. Leave any other item as it is. If it is already Done, mention it in the answer, because something new happened on it.

   Other types, such as discussions and security advisories, cannot be project items. Mention them in the answer instead. Do not mark notifications as read.

3. Read what is open.

   ```bash
   ghp ls -q "no:status"
   ghp ls -q "status:Ready,\"In progress\",\"In review\""
   ```

4. Answer with the new items, then the top Ready items, then one proposal with its reason. The user's order decides, so propose something else only for a concrete reason, such as a deadline or a person who is blocked. Consider both areas, because GitHub shows them in separate views. Mention what moved to Done in one line.

Then the user decides. Move new items to Backlog or Ready as they say. When they drop a new item, delete it and mark its notification as read, because the next refresh would add it again:

```bash
ghp delete <id>
gh api -X PATCH notifications/threads/<notification-id>
```

## Start

Start a task only when the user picks it.

1. Look for a session that already works on it, by its link or title, in the session list and in any `ho-orchestrate` status file. Continue that session if there is one.
2. Otherwise start a session in the local clone of the task's repository, and ask before cloning a missing one. Give it the link, or the title and body when there is no link, and what the user said about the task. The brief follows `ho-orchestrate`.
3. Move the item to In progress.

When this harness cannot start sessions, do the task in this session.

## Update

Move, reorder, or edit items when the user asks. Find the item by its link or title in `ghp ls`, and ask when more than one matches.

```bash
ghp mv <id> "in review"
ghp reorder <id> --top
ghp reorder <id> --after <other-id>
```
