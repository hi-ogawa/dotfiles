At the start of every session in this repository, read the repository-root `README.md` before responding or taking action.

Before running `./sync.sh apply`, run `./sync.sh diff` with the exact same file filter and inspect the destination changes. Never broaden a file-specific sync request to its parent group.

When the user asks to catch up dotfiles, pull the latest commits, summarize the incoming commits, then summarize how the synced configs differ from the system with `./sync.sh status` and `./sync.sh diff`. Read the full diff output rather than a truncated one, and don't apply or save anything. If the incoming commits add a skill, say that `./sync-skills.sh` needs to run, and if they remove or rename one, list the stale links in `~/.agents/skills` and `~/.claude/skills` to delete. End with a recommendation of which differences to apply on this machine and which to leave, with a reason for each one to leave. Not applying anything rules out the action, not the recommendation.

Commit subjects start with the area they change, such as `skill:`, `agents:` for the instructions shared by `claude/CLAUDE.md`, `codex/AGENTS.md`, and `opencode/AGENTS.md`, or a tool name such as `claude:` for a change to that tool alone.
