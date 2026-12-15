---
name: ho-pr
description: >-
  Create a draft pull request with a description in the user's style. Use whenever creating a pull request or writing a PR description.
---

# Pull Request

Create the PR as a draft.

- Put related links first as bullets, e.g. `- closes <url>`, `- follow-up to <url>`, `- part of <url>`, `- stacked on <url>`, `- review artifact <url>`.
- Put a `WIP 🤖` line right after the link bullets, which marks the PR as agent-written and not yet reviewed by the user. Keep it on every later edit, and leave removing it to the user.
- Title follows the repo's commit convention.
- GitHub's stacked PRs only support a linear stack, and it refuses to retarget a PR inside one. When a PR depends on another in a way that would not form a linear stack, base it on `main`, link the dependency as `- depends on <url>`, and tell the user.

## Scope

A PR is a draft for evaluating a change, so it shows the whole intended change. Scope it by intent, not by what avoids overlap with other open PRs. PRs that overlap, duplicate each other, or conflict are fine, because conflicts are resolved when one of them lands. Do not split, narrow, fold, or close a PR to avoid them.

## Description

The goal is a description a reviewer can skim for the most information per line. The points below are defaults that usually serve it, so judge each against the PR at hand and drop or bend any that would only add length.

- Organize the description into `###` sections. `### Why` and `### What` are the minimal starting point, and the rest is a case-by-case call on what helps a reader of this PR, such as a `### Notes` for what explains or qualifies the change, or sections that split a large change by area.
- Name what changes before saying how, so each section reads without the code or the base PR open.
- Show the change with a minimal snippet, table, list, or diagram when it says more than prose would. A snippet shows what a caller writes and gets back, not internal data such as an encoded form.
- Give the reason a user or reviewer cares about, not the test or measurement that revealed it.
- Leave out routine validation, such as lint, tests, or CI passing, which the checks already show and which says nothing about the change.
- Prefer behavior a user or reviewer sees over internals such as function names, file paths, or types, because the diff already shows them, and they change with every round of review, so the description would keep going stale. Time updates following the Revision section in `ho-writing`.
- Before creating the PR, reread the description as a reviewer who has seen neither the code nor this conversation, and rewrite what they could not follow.

## Screenshots

Add a screenshot only when the user asks for one. Decide case by case what it shows, such as the whole page or one component, so it carries enough of the UI to evaluate the change. Capture it at a device scale factor of 1, so the image shows at its on-screen size and the frame matches the page. When it shows the whole page, frame it in a mock browser window so it stands apart from the GitHub page, by running this skill's script, which needs ImageMagick.

```bash
<skill-dir>/scripts/frame-screenshot.sh <input.png> <output.png>
```

For terminal output, prefer a fenced text block, because reviewers can copy and search it. When color matters, capture the output with colors forced, because most tools drop them when they write to a file, and render it with this skill's script, which draws its own terminal window frame. The optional last argument is the device scale factor.

```bash
FORCE_COLOR=1 <command> > output.ansi 2>&1
npx -y -p playwright node <skill-dir>/scripts/render-terminal.mjs output.ansi output.png [scale]
```

Host it in an unlisted gist and embed its raw URL, because `gh` cannot upload an image to a PR description and a committed image would land in the repo.

```markdown
![<what the image shows>](https://gist.githubusercontent.com/<user>/<gist-id>/raw/<basename>)
```

`gh gist create` rejects binary files such as PNG, so create the gist with a short text file, then clone it, commit the image, and push.

```bash
gh gist create notes.md --desc "Screenshot description"
gh gist clone <gist-id>
```

Use `gh gist clone` rather than `git clone` on the printed URL, because `gh` uses the configured SSH protocol, and a push over HTTPS has no credentials.

## Reading and Editing

A PR has other writers, such as the user, CI, and other sessions, so what you wrote or saw earlier may no longer be true. Fetch the PR right before you edit its description or say anything about its current state, such as what the description contains, whether checks pass, or whether it is merged. This includes a passing remark in a summary. When you edit the description, rewrite only the stale prose and keep the rest as it is. Mention the description to the user only when you edited it, not to report that it still matches.
