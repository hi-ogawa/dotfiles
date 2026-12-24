---
name: ho-artifacts
description: >-
  Author visual artifacts, either Markdown notes with SVG figures or self-contained HTML pages, iterate on them locally (alongside ho-dev-notes), and share them via gists on request. Use only when the user explicitly invokes "ho-artifacts".
---

# Artifacts

Turn a dev process (PR review, architecture exploration, bug triage, design exploration) into something visual when a picture, a layout, or interaction communicates better than plain Markdown.

This skill delegates the content to you and fixes only the workflow around it. The deliverable is a local file next to the topic's notes, which the user opens directly. Share it only when the user asks. The mechanics below are required so artifacts stay easy to find. Everything else is your call.

## Authoring

### Choose the medium

Pick the lightest medium that carries the material, because a richer medium that Markdown could equally replace only costs iteration time:

1. **Markdown alone** when text, tables, and code blocks are enough. That is a plain `ho-dev-notes` note, not an artifact.
2. **Markdown with SVG figures** when the explanation needs pictures but each picture can be static. Narrative explanations usually belong here: short steps in Markdown, each paired with a figure that shows exactly that step's point.
3. **HTML** only when the material needs what a page alone gives: motion or manipulation that is itself the point, a layout Markdown cannot express such as a UI mockup or a dense side-by-side comparison, or computation from inputs or data.

A Markdown note can link to a small HTML page for the one part that needs it. Do not add interaction as a stand-in for an explanation, or prose as a stand-in for a picture. When the request leaves the medium open, pick one and name it in your reply so the user can redirect before the details matter.

### Write for the reader

Most of a page's design is your call. The points below set its pitch, its UI, and the one hard constraint.

- **The reader's background**: pitch the content at the reader's evident background, which means assuming the prerequisites the conversation shows they have instead of simplifying until the text turns vague.
- **A decent UI**: give the page the ordinary, conventional UI a careful developer would, such as a readable line length, a clear hierarchy, and controls shaped by what the user does rather than by the data behind them, because current models produce that at little extra cost per iteration. What the UI serves depends on the page: understanding for an explanation, and getting the job done for a tool. Leave out effects and controls that serve neither, such as decorative animation or settings nobody asked for.
- **Your own structure**: organize the content however you judge most effective for the request and the material. Choose the structure, visuals, and interaction from your own instinct, and write the first draft without reaching for a template or the references.
- **Accuracy**: inspect the material in full first, such as the complete diff and enough surrounding code to explain behavior, and treat earlier explorations as context rather than a specification. Verify every claim and drawn structure against the actual code, and keep illustrative values distinguishable from measured ones.

### Pickable pages

When a page shows candidates for the user to choose from, make them pickable. The user picks and adds notes on each candidate, with your recommendation preselected, and one button copies the picks as text to paste back into the session, with no preview of the copied text. Leave it out when the user asks for not pickable.

## Iteration

The user reviews the draft and steers from there. `references/` holds material to bring in at that point, when the user asks for it or the feedback calls for it:

- `explain-diff.md`: fitting a page about a change to its reader.
- `patterns.md`: provenance links, navigation, and code highlighting.
- `archive/`: the retired, more prescriptive version of this skill. Read it only when the user points to it.

## Mechanics

### Location

Author artifacts inside the relevant `ho-dev-notes` topic directory, following that skill's convention, so they live next to the topic's notes. If there is no topic directory, use a temporary directory.

### Markdown with SVG

Put figures in an `images/` directory in the topic directory and embed them with relative links, which the local Markdown preview renders. Make each SVG show one point, and state that point in the image alt text. Give each SVG `width` and `height` equal to its `viewBox`, and size text in those units as page pixels, so a figure displays at its drawn size instead of stretching to the preview width. Start each SVG with an opaque background, because a transparent figure with dark text is unreadable in a dark-themed preview or gist. When a figure plots data, generate it with a small script kept beside it rather than drawing values by hand.

### HTML

Keep the page in one self-contained `.html` file. External scripts and styles from a CDN are fine when pinned to exact versions, as long as the page stays readable without them.

### Sharing

Share an artifact when the user asks. HTML pages go through the artifacts site and Markdown notes through a plain gist, and both are readable by anyone with the URL.

- **HTML pages**: create an unlisted gist and send the user its URL on the artifacts site, which serves gist files as real pages. The URL includes the gist owner's login.

  ```bash
  gh gist create app.html --desc "App description"
  gh api user --jq .login
  ```

  ```text
  https://artifacts.hiro18181.workers.dev/_gist/<user>/<gist-id>/<filename>
  ```

- **Pages in a repository**: the site also serves files from a GitHub repository at `/_github/<user>/<repo>/<ref>/<path>`, which suits a page already committed to a repository, such as one on a PR branch.
- **What the site serves**: it serves only gists and repositories of the users in its `ALLOWED_USERS` list. It caches each response for 5 minutes, so when the user needs an exact version right away, send a gist revision URL `/_gist/<user>/<gist-id>/<rev>/<filename>` or use a commit SHA as `<ref>`.
- **Markdown notes with SVG figures**: publish the topic's notes and figures as one gist and send the user the gist URL, because gist renders the Markdown itself. Gist breaks relative image links and has no directories, so as a temporary workaround:
  - Create the gist first, then update its copies of the notes so each image link points to `https://gist.githubusercontent.com/<user>/<gist-id>/raw/img-<n>-<basename>`. Keep the local notes' relative links unchanged.
  - Upload the notes as `<n>-<name>.md` and the images as `img-<n>-<basename>`, each numbered in reading order from 0 with the primary note first, and name each note for what it covers, such as the topic for the primary note. Gist lists files by name, so this makes the gist open on the primary note and keeps both groups in order.
- **Before sharing**: unlisted gists are readable by anyone with the URL, and every page on the artifacts site shares one origin. So check for secrets, local paths, and sensitive data first, and give browser storage an app-specific prefix.
