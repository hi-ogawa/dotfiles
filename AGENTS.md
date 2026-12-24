At the start of every session in this repository, read the repository-root `README.md` before responding or taking action.

Before running `./sync.sh apply`, run `./sync.sh diff` with the exact same file filter and inspect the destination changes. Never broaden a file-specific sync request to its parent group.

When the user asks to catch up dotfiles, the result is a decision on what to bring onto this machine, which the user then applies. Pull the latest commits and summarize them, then read the full output of `./sync.sh status` and `./sync.sh diff`, not a truncated one, and recommend which differences to apply and which to leave, with a reason for each one to leave. Don't apply or save anything. If the incoming commits add a skill, say that `./sync-skills.sh` needs to run, and if they remove or rename one, list the stale links in `~/.agents/skills` and `~/.claude/skills` to delete.

Commit subjects start with the area they change, such as `skill:`, `agents:` for the instructions shared by `claude/CLAUDE.md`, `codex/AGENTS.md`, and `opencode/AGENTS.md`, or a tool name such as `claude:` for a change to that tool alone.
