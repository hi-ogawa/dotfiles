---
name: ho-attach-chrome
description: >-
  Attach to the user's running Chrome through the Playwright extension, to work in their logged-in tabs. Use when a task needs a page behind the user's login or the current state of a tab they have open, before trying any other browser, or when the user mentions the Playwright extension.
---

# Attach to the User's Chrome

The user's everyday Chrome holds their logins and open tabs. Other browsers, such as an app's built-in one or one that `playwright-cli open` starts, have their own profile, so they stop at a login page. Public pages and local development need no login, so they don't need this.

The user approves each connection in Chrome, picks the tabs to share, and can watch or take over at any time.

## Attach

Prepare what the task needs first, such as the text and files for a form, so one connection is enough. Then tell the user to expect the approval page right before attaching, because it times out. The default is 30 seconds, and this config allows 60.

Run every command from a scratch folder, because the CLI writes snapshots and logs into the current one.

```bash
echo '{ "browser": { "cdpTimeout": 60000 } }' > cli.config.json
playwright-cli attach --extension=chrome --session=<name> --config="$PWD/cli.config.json"
playwright-cli -s=<name> tab-list
```

If attaching fails, `playwright-cli list --all` shows which Chrome profiles have the extension. A profile other than the default one needs `--profile-dir-name`.

## Work

`playwright-cli --help` lists the commands. A few things are specific to working in the user's own browser:

- **Scope**: touch only the tab the task is about, even when more are shared.
- **Existing input**: read the page before changing it, because the user may have edited it.
- **Forms that change by themselves**: read the whole form back at the end, because choosing one field can reset another.
- **Uploads**: they need "Allow access to file URLs" turned on for the extension at `chrome://extensions`. Without it, the upload fails and its open file chooser blocks the tab until you detach.
- **Final step**: leave submitting, sending, and buying to the user.

## Detach

```bash
playwright-cli -s=<name> detach
```

The tab stays open as you left it, so the user can review and finish there. Attaching again needs a new approval.
