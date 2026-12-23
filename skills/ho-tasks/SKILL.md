---
name: ho-tasks
description: >-
  Read and update the user's task list, a private GitHub project shared by the user and all agent sessions, and start work from it. Use only when the user explicitly invokes "ho-tasks".
---

# Tasks

The task list is a queue between GitHub and agent sessions, kept in a GitHub project. New issues and PRs come in without a status. Sorting one moves it to Ready or Backlog. The first Ready item is the next to start. The list also holds tasks with no GitHub link, and personal ones.

Edit it with [`ghp`](https://github.com/hi-ogawa/ghp), whose `--help` covers the commands. If `ghp status` shows no project, ask the user for its URL.

In review means someone else acts next, which includes waiting for a reply on an issue.

Area is Work or Personal. Leave it empty when it is unclear, because the work views also show items without one.

## What's next

When the user asks what is next, or invokes this skill without a request, refresh the list and propose one task.

1. Move finished work to Done. The filter `is:closed -status:Done` finds it, and it matches merged PRs too.

2. Add the issues and PRs from unread notifications that involve the user.

   ```bash
   gh api --paginate 'notifications?participating=true' --jq '.[] | [.id, .reason, .subject.type, .subject.title, (.subject.url // "" | sub("api.github.com/repos/"; "github.com/") | sub("/pulls/"; "/pull/"))] | @tsv'
   ```

   Adding a URL that is already in the project returns the existing item. Add without an area, and set the area only when the item turns out to be new, so the user's own choices stay. If the item is already Done, mention it in the answer, because something new happened on it.

   Other types, such as discussions and security advisories, cannot be project items, so mention them in the answer. Do not mark notifications as read.

3. Answer with the new items and a suggested status for each, then the top Ready items, then one proposal with its reason. Propose the first Ready item unless something else is more urgent, such as a deadline or a person who is blocked. Consider both areas, because the user sees them in separate views. Mention what moved to Done in one line.

Sort new items only after the user answers, because the table views hide Backlog, so a wrong guess would go unnoticed. When the user drops one, delete it and mark its notification as read, because the next refresh would add it again.

```bash
gh api -X PATCH notifications/threads/<notification-id>
```

## Start

When the user picks a task:

1. Look for a session that already works on it, by its link or title, in the session list and in any `ho-orchestrate` status file. Continue that session if there is one.
2. Otherwise start a session in the local clone of the task's repository, and ask before cloning a missing one. Give it the link, or the title and body when there is no link, and what the user said about the task. The brief follows `ho-orchestrate`.
3. Move the item to In progress.

When this harness cannot start sessions, do the task in this session.
