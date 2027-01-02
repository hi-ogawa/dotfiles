# Claude Code Configuration

## Files

- `settings.json` - Shared settings for `~/.claude/settings.json`. Merge by hand because the local file keeps machine-specific keys such as `env`
- `notify.mjs` - Desktop notification hook script
- `export-sessions.mjs` - Exports session transcripts to Markdown
- `CLAUDE.md` - Synced to `~/.claude/CLAUDE.md`

`CLAUDE.md` is maintained separately from `../codex/AGENTS.md` and `../opencode/AGENTS.md`, so port shared sections by hand. It has no attribution rules. `settings.json` sets `attribution.pr` to an empty string, so pull request descriptions carry no Claude Code line, while commits keep the default `Co-Authored-By` trailer.

See [Moving from Codex to Claude Code](codex-to-claude.md) for session forks, background sessions, worktree scoping, and permissions.

## User-Level Instructions (`CLAUDE.md`)

`~/.claude/CLAUDE.md` is loaded as system instructions for every Claude Code session, across all projects. Use it for global policies that should always apply regardless of the project's own `CLAUDE.md`.

Multiple `CLAUDE.md` files can coexist at different scopes and are all loaded. Priority order (highest to lowest): managed policy (`/etc/claude-code/CLAUDE.md`) → project-level (`./CLAUDE.md`) → user-level (`~/.claude/CLAUDE.md`).

- [Memory and instructions docs](https://code.claude.com/docs/en/memory)

## Departures from App Defaults

Claude Code and the desktop app shape every session through their own system prompt, system reminders, and design. Some of these defaults conflict with this setup. `CLAUDE.md` is loaded with a note that it overrides default behavior, so a rule there can counter them. When an agent keeps doing something odd, first check whether the app asks for it. If it does, write a rule in `CLAUDE.md` that names the app's behavior and gives the reason to do otherwise.

The table lists the departures so far. Recheck them from time to time, because a Claude Code or desktop app upgrade can fix or change the default a rule counters. A rule whose default is gone is dead weight, and a rule whose default changed may no longer counter it.

| App default | What this setup does | Where |
| --- | --- | --- |
| Polling CI is forbidden in favor of Auto-fix, which never reports passing checks | Run one background `gh pr checks --watch` when the user asks | `CLAUDE.md`: Waiting on CI |
| Sessions and forks go into app worktrees under `.claude/worktrees/` | Use sibling worktrees from [ho-worktrees](../skills/ho-worktrees/SKILL.md) | `CLAUDE.md`: Sessions and worktrees, [Worktrees](#worktrees) |
| Fork reminders say to isolate because another session works in this checkout | Ignore them, because forks share the checkout on purpose | `CLAUDE.md`: Sessions and worktrees, [Worktrees](#worktrees) |
| A note from a side session or a fork is reported to the user | Report a side session's state in one line, and nothing for a fork the user created | `CLAUDE.md`: Sessions and worktrees |
| Rewind notes say to check files the discarded turns may have changed | Ignore them | `CLAUDE.md`: Sessions and worktrees |
| Connectors from claude.ai, such as Gmail and Google Drive, load into every session | Turn them off and use CLIs such as `gws`, so agents don't choose between two tools for the same job | `settings.json`: `disableClaudeAiConnectors` |
| A session gets only the date, so it can't tell how much time passed between messages | Add the time to every message | `settings.json`: `UserPromptSubmit` hook, [Message Time](#message-time) |
| Session transcripts are deleted after 30 days | Keep them for about 10 years, and delete old ones by hand after exporting the conversations to Markdown | `settings.json`: `cleanupPeriodDays`, [Session Export](#session-export) |
| Auto-memory saves corrections and preferences | Propose the change in `AGENTS.md` or these dotfiles | `CLAUDE.md`: Memory |
| The built-in browser is the default for every page. It keeps its own logins, separate from the everyday Chrome and shared by all desktop app sessions | Attach to the everyday Chrome for pages behind a login, because it is already signed in and the user approves each connection | [ho-user-browser](../skills/ho-user-browser/SKILL.md) |
| `show_pane` opens only files in folders granted to the session, and the file pane refuses links to HTML files outside them | Write absolute paths, not `~` paths, and grant a folder only before linking an HTML file in it or using `show_pane` | `CLAUDE.md`: Links to files outside the working tree, [Desktop App Folder Access](#desktop-app-folder-access) |

### Worktrees

Claude Code manages its own worktrees under `<repo>/.claude/worktrees/` (`claude -w`, EnterWorktree), and a forked session can receive a system reminder to isolate into one before editing. While a session is inside such a worktree, it can only switch to other worktrees there and refuses shell commands it cannot statically verify, which cannot be turned off. That conflicts with the [ho-worktrees](../skills/ho-worktrees/SKILL.md) sibling convention, so `CLAUDE.md` tells Claude to ignore the fork reminder.

- [Worktrees docs](https://code.claude.com/docs/en/worktrees.md)

### Desktop App Folder Access

To open a file from any folder, click a link to it in Claude's message. The link works when Claude writes the absolute path, but not a path that starts with `~`. No setup is needed, except for HTML files.

An HTML file opens in the file pane only from the session's own folder or a folder granted with `request_directory`, while Markdown, code, and images open from anywhere. Claude can also open a file in the pane by itself with `show_pane`, with the same folder limit for every file type. A grant asks you to trust the folder, so Claude grants a folder only before it links an HTML file there or uses `show_pane`.

## Message Time

The `UserPromptSubmit` hook in `settings.json` runs `date`, and Claude Code adds its output to each message as context. Agents then know the time and how long ago the last message was, which matters in threads that stay open for hours or days. The time is in the machine's own timezone.

- [UserPromptSubmit hook](https://code.claude.com/docs/en/hooks#userpromptsubmit)

## Notifications

`settings.json` runs `notify.mjs` from two hooks:

- `Stop` shows the final assistant message when a turn finishes.
- `Notification` shows the notification text for permission prompts and MCP elicitation dialogs. Claude Code sends these only after about six seconds without typing, so they skip prompts you are already watching.

`idle_prompt` is left out because `Stop` already covers a finished turn.

The script calls the OS directly, so it does not depend on terminal notification support or tmux passthrough. It supports Linux `notify-send`, WSL through PowerShell [BurntToast](https://github.com/Windos/BurntToast), and macOS `osascript`. Requires Node.js on `PATH`. It is a copy of [`../codex/notify.mjs`](../codex/notify.mjs) with the title and message adjusted for Claude Code, so port fixes by hand.

The script exits early in Claude desktop app sessions (`CLAUDE_CODE_ENTRYPOINT=claude-desktop`), because the app shows its own notifications for them.

Claude Code also has built-in desktop notifications in iTerm2, Ghostty, and Kitty. `preferredNotifChannel` is set to `notifications_disabled` so they do not duplicate the hook. Hooks still run with that value.

- [Terminal notifications](https://code.claude.com/docs/en/terminal-config#get-a-terminal-bell-or-notification)
- [Notification hook](https://code.claude.com/docs/en/hooks#notification)

## Session Export

Claude Code keeps session transcripts as JSONL under `~/.claude/projects`. They are large and hard to read, so export the conversations to Markdown from time to time:

```bash
node claude/export-sessions.mjs <output-dir>
```

Each session becomes one file in a folder per month, with the messages in full and one line per tool call. Tool output, thinking, images, and subagent transcripts are left out, and so are sessions that ran in the temp directory. A rerun updates the sessions that are still on disk and keeps the files of those already deleted.

The script redacts common key formats, but it can't recognize a password, so keep the output private.

After an export, delete old transcripts to free the space. `cleanupPeriodDays` in `settings.json` keeps Claude Code from deleting them first, because it doesn't know what has been exported. This command deletes files that were last written more than 30 days ago, and a deleted session can no longer be resumed. It skips `memory/`, where Claude Code keeps its auto-memory. Replace `-delete` with `-print` to see the files first.

```bash
find ~/.claude/projects -type f -mtime +30 -not -path '*/memory/*' -delete
```

## See Also

- [Claude Code settings](https://code.claude.com/docs/en/settings)
- [Claude Code Hooks Docs](https://code.claude.com/docs/en/hooks)
