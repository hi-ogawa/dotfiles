---
name: ho-attach-chrome
description: >-
  Attach to the user's running Chrome through the Playwright extension, to work in their logged-in tabs. Use when a task needs a page behind the user's login or the current state of a tab they have open, before trying any other browser, or when the user mentions the Playwright extension.
---

# Attach to the User's Chrome

Attach with `playwright-cli attach --extension=chrome`. The CLI comes with its own skill, and `playwright-cli --help` prints the path to it, relative to the current folder. Next to that file, `references/session-management.md` explains attaching through the extension, choosing a profile, and detaching.

- **Approval**: the user approves each attach in Chrome within 30 seconds, so prepare the content first and tell them right before attaching. A `--config` file with `{ "browser": { "cdpTimeout": 60000 } }` allows 60 seconds.
- **Uploads**: they need "Allow access to file URLs" turned on for the extension at `chrome://extensions`. Without it, a failed upload blocks the tab until you detach.
- **Handing back**: leave submitting, sending, and buying to the user. Then detach, which keeps the tab open for them to finish.
