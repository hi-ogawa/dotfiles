# Review Mode

Build the context a reviewer needs before judging a change. Bug hunting belongs to a dedicated review command, so mention a concrete bug only if it surfaces along the way.

## Gather

For a PR, read its description, linked issues, and review discussion with `gh`, then the diff. For a branch or commit, read the diff against its base. Read enough surrounding code to see what the changed code plugs into, such as its callers and the state it touches. Use read-only commands only, and do not run tests or builds.

## Report

Write `REVIEW.md` in a `review-<slug>/` topic directory covering:

- **Why**: the problem or motivation, from the PR and linked issues.
- **What changes**: behavior a user or caller sees, before and after.
- **Shape**: the main flow through the change from its entry point, with source links, separating the core change from mechanical edits.
- **Where to look**: the parts that deserve a careful read, open questions, and unresolved review threads.

When the shape spans more than a few steps, draw it as a companion figure following `ho-artifacts`.

## Findings

When the note lists findings, such as bugs that surfaced along the way or results from review subagents, label each one with three things. Settle them while writing the finding, because a label added afterwards rests on claims nobody checked.

- **Introduced or pre-existing**: check the same code on the base, for example with `git show <base>:<path>`. For a stacked PR, the base is the parent PR's branch, not `main`.
- **Confirmed or plausible**: confirmed means it was reproduced or traced end to end, and plausible means it was inferred from reading.
- **Severity**:
  - P0 harms people who did not opt in as soon as the change ships, such as a regression in existing behavior, data loss, or a false pass. A false pass is when something meant to catch a problem lets it through, for example a test assertion, an input validation, or a permission check. P0 blocks merge.
  - P1 is a real bug in what the PR adds, or a claim the PR makes that is not true. It fails loudly and only affects people using the new behavior, so it should be fixed before merge, but a quick follow-up can be argued for.
  - P2 belongs in the PR or a quick follow-up.
  - P3 is a nit or a pre-existing issue.

Order findings by severity, and say so when nothing is P0 or P1. When findings come from subagents, give them this format in the brief, and recheck the introduced-or-pre-existing call yourself before writing it down.

Reply in chat with the note path and a short summary of why, what changes, and where to look.
