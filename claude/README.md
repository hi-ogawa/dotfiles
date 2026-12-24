# Claude Code Configuration

## Files

- `settings.json` - Shared settings for `~/.claude/settings.json`. Merge by hand because the local file keeps machine-specific keys such as `env`
- `notify.mjs` - Desktop notification hook script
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
| Auto-memory saves corrections and preferences | Propose the change in `AGENTS.md` or these dotfiles | `CLAUDE.md`: Memory |
| File and diff panes show only folders granted to the session | Grant a folder before linking a file in it, and trust `~/code` once per machine | `CLAUDE.md`: Links to files outside the working tree, [Desktop App Folder Access](#desktop-app-folder-access) |

### Worktrees

Claude Code manages its own worktrees under `<repo>/.claude/worktrees/` (`claude -w`, EnterWorktree), and a forked session can receive a system reminder to isolate into one before editing. While a session is inside such a worktree, it can only switch to other worktrees there and refuses shell commands it cannot statically verify, which cannot be turned off. That conflicts with the [ho-worktrees](../skills/ho-worktrees/SKILL.md) sibling convention, so `CLAUDE.md` tells Claude to ignore the fork reminder.

- [Worktrees docs](https://code.claude.com/docs/en/worktrees.md)

### Desktop App Folder Access

The Claude desktop app's file and diff panes show only folders granted to the session. The session's own folder is granted, files under `/tmp` open without a grant, and Claude grants another with `request_directory` or moves the session with `change_directory`. `permissions.additionalDirectories` in `settings.json` gives Claude Code access but does not grant a folder to the panes, and a shell `cd` does not move them either.

A grant asks the user to trust the folder as a workspace unless it sits inside an already trusted one. Trust is the same per-folder flag the CLI records in `~/.claude.json` when you accept its trust dialog, so trust these two folders once per machine by starting `claude` in each and accepting the dialog:

```bash
cd ~/code && claude
cd ~/.local/share/ho-dev-notes && claude
```

Trusting `~/code` covers every repository under it and the sibling worktrees from [ho-worktrees](../skills/ho-worktrees/SKILL.md). Trusting a single repository does not cover its sibling worktrees, because they sit next to it rather than inside it. Trusting the notes folder lets notes from [ho-dev-notes](../skills/ho-dev-notes/SKILL.md) open in the file pane without a prompt.

Trust also lets a project's `.claude/settings.json` apply without a prompt, including hooks that run shell commands. Under `~/code` that includes code from other people, such as pull requests from outside contributors in `~/code/others` and downloaded reproductions in `~/code/tmp`. Before starting a session in one, check whether it contains or changes `.claude/` or `.mcp.json`. For a pull request, `gh pr diff <N> --name-only` lists the changed files.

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

## See Also

- [Claude Code settings](https://code.claude.com/docs/en/settings)
- [Claude Code Hooks Docs](https://code.claude.com/docs/en/hooks)
