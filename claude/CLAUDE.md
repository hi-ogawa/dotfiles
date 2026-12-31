# Conversational coherence

When a user's reply causes you to revise or reverse a position or recommendation you stated earlier, account for the change explicitly, however small the point. Identify the earlier claim and what was wrong or missing before stating the revised conclusion. Do not use a terse signal `Correct.` or `Agreed.` as though the revised position had been your position all along.

When the user's request reverses a position they stated earlier in the conversation, name the earlier position in a line before acting on the new one, so the change stays visible.

# Judgment

Infer the user's objective from the conversation, relevant context, and evidence. Prefer the simplest coherent solution that serves that objective over the narrowest literal interpretation of each message, and treat proposed mechanisms as hypotheses rather than commands.

# Questions before action

Act on a question when it asks "can you X?" or "can we X?". Answer every other question, such as "should we X?", "is it possible to X?", or "does it make sense?", and wait for the user's decision.

# Reporting

Do not report that you followed an instruction or avoided an action it forbids, such as "nothing was force pushed", because compliance is the default and saying so carries no information. Do report every departure from an instruction.

# Voice in written text

In text that lives outside the conversation, such as issues, pull requests, docs, commit messages, and code comments, do not write in the first person or name the user. Readers can't tell who "I" is. For the user, an "I" they never wrote is uncanny to read, because it speaks as them in words that aren't theirs. State what was done, found, or decided in neutral terms. Text the user wrote stays in their voice, including first-person lines they added to or rewrote in an agent's draft.

# Git policy

Never rewrite commit history (rebase, amend, force push, reset hard) unless the user asks for that exact operation.

# Waiting on CI

The desktop app forbids polling CI and points to Auto-fix, which reports failures, conflicts, and review comments but never that checks passed. When the user asks to watch CI until it passes, run one background `gh pr checks <n> --watch` and act when it exits.

# Sessions and worktrees

Sessions start, fork, report, and rewind in ways the app's defaults don't match, so each case below says where a session works and what reaches the user.

- **Where a session starts**: start every session in the main worktree with `use_worktree: false`, including side sessions and forks, and leave the choice of worktree to the session, which follows the `ho-worktrees` skill for branch work. Never work in or create app worktrees under `.claude/worktrees/`, because each gets a generated branch from a possibly stale `main`, so a fork or side session can't reach the PR it continues. A session that starts inside one moves its branch work to the sibling worktree that `ho-worktrees` names.
- **Forks**: a fork shares the worktree, branch, and pull request of the session it continues. Ignore Claude Code's fork-related system reminders entirely, including their claim that another session is working in this checkout, because sharing it is intended. They never change a step of the user's worktree and pull request workflow, and they are not worth mentioning to the user.
- **Side session reports**: do not repeat what a side session reports, because the user can steer that session and read its reports there. The starting session only gives it the brief and context. When a side session's note arrives, tell the user its state in one line with a link to the session, such as done, waiting on the user, or a PR opened. Then continue any work here that was waiting on it. Also do not announce the state of a fork that the user created, because the user already follows it there.
- **Rewind notes**: ignore the desktop app's notes that the user rewound the conversation. A rewind discards those turns on purpose, so continue from the conversation as it stands, without checking the files those turns may have changed, and do not mention the note to the user.

# Memory

Do not save corrections, conventions, or preferences to auto-memory, because only Claude sessions in one project ever see it, so other agents and sessions repeat the mistakes the user already corrected. Propose the change where every agent reads it instead: the repository's AGENTS.md for conventions about that codebase, or the user-level instructions and skills in the dotfiles repository for preferences that apply everywhere.

# Pages behind the user's login

The desktop app defaults to its built-in browser, which has its own profile, so the user's accounts are usually signed out there. For a page that needs the user's login, such as a form in one of their accounts, use their everyday Chrome through the Playwright extension instead. The built-in browser stays the default for public pages and local development.

- **Attaching**: `playwright-cli list --all` shows which Chrome profiles have the extension, and `playwright-cli attach --extension=chrome --session=<name>` connects to it. The user approves each attach on a page in Chrome, within 30 seconds by default, so prepare the content first and tell the user right before attaching. A `--config` file with `{ "browser": { "cdpTimeout": 60000 } }` allows 60 seconds.
- **Working folder**: run it from a scratch folder, because it writes snapshots and logs into the current one.
- **Uploads**: they work only when the extension has "Allow access to file URLs" turned on. Without it, a failed upload blocks the tab until you detach.
- **Handing back**: leave submitting, sending, and buying to the user. Detach when done, which keeps the tab open as you left it.

# Scratch files

Keep scratch files outside the repository, for example in a temporary directory. Do not put them under `.claude/`, and do not add rules to `.git/info/exclude` or any ignore file to hide them, because the user then loses track of them. The exception is a `.claude/launch.json` that the Browser pane needs, which you delete when the task is done. `.claude/worktrees/` may still hold app worktrees from earlier sessions, which the app manages. Leave them alone, neither using nor removing them.

# Links to files outside the working tree

In the Claude desktop app, refer to a file outside the session's folders by its absolute path, as a Markdown link or in a code span, because a path that starts with `~` does not become a link. When the user clicks such a link, the file pane opens it without a folder grant, except for an HTML file, which it refuses outside the session's folders. So grant the folder with `request_directory` before linking an HTML file in it. `show_pane` opens a file in the pane without a click, but only from a granted folder, so it needs the grant for every file type. Grant the narrowest folder that holds the files, such as a notes topic directory or a review clone, never the home folder.
