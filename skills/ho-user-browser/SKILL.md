---
name: ho-user-browser
description: >-
  Attach to the user's running Chrome through the Playwright extension, to work in their logged-in tabs. Use when a task needs a page behind the user's login or the current state of a tab they have open, before trying any other browser, or when the user mentions the Playwright extension.
---

# User's Browser

Attach with `playwright-cli attach --extension=chrome`. The CLI comes with its own skill, and `playwright-cli --help` prints the path to it, relative to the current folder. Next to that file, `references/session-management.md` explains attaching through the extension, choosing a profile, and detaching.

- **Approval**: the user approves each attach in Chrome within 30 seconds, so prepare the content first and tell them right before attaching. A `--config` file with `{ "browser": { "cdpTimeout": 60000 } }` allows 60 seconds.
- **Uploads**: they need the file access setting under Setup. Without it, a failed upload blocks the tab until you detach.
- **Handing back**: leave submitting, sending, and buying to the user. Then detach, which keeps the tab open for them to finish.

## Setup

The user does these steps once per machine, so point them here when a piece is missing. The [extension's README](https://github.com/microsoft/playwright/tree/main/packages/extension#readme) has the details, including what to do when a tab drops out.

1. Install the `@playwright/cli` npm package globally.
2. Install the [Playwright Extension](https://chromewebstore.google.com/detail/playwright-extension/mmlmfjhmonkocbjadbfplnigmagldckm) in the Chrome profile that has the logins. `playwright-cli list --all` shows which profiles have it.
3. For uploads, open the extension's details at `chrome://extensions` and turn on "Allow access to file URLs".

On each attach, a page opens in Chrome where the user picks the tabs to share. The README also describes a token that skips this approval. Leave it unset, because the approval is what keeps the user in control of their own browser.
