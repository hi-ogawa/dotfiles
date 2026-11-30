---
name: ho-local-repos
description: >-
  Use ~/code/ as a local repository library. Use only when the user explicitly writes "ho-local-repos" or "ho-repos".
---

# Local Repositories

Use repositories under `~/code/` as local context for the task.

## Scope

- `~/code/others/` contains cloned external and open-source repositories. Check here first for external projects.
- `~/code/personal/` contains the user's projects. Use it when the request concerns prior personal work or a personal repository.

Infer from the request whether a repository is reference material or the work target. Inspect it without changes when using it as a reference, and follow the normal editing workflow when the user wants work done there.

## Freshness

A clone shows the code as of its last pull, which can be weeks old. Before using a reference clone as the current code, run `git fetch` and compare `HEAD` with the remote's default branch. Read the current code from `origin/<default>` with `git show` or `git grep`, or from a separate worktree when the task needs a build. Do not pull or switch branches in the clone, because other sessions may be reading it. When the task concerns a released version, such as the behavior of a dependency pinned in a project, read at that version's tag instead. State the commit that findings are based on.

## Cloning

Prefer an existing clone. If the repository is unavailable, ask before cloning. Use `git clone --depth=1` by default, and clone full history with a plain `git clone` when the task requires it, such as `git log -S` or blame across history. Avoid partial clones such as `--filter=blob:none`, because history searches then fetch file contents one by one over the network.
