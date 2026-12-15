---
name: ho-orchestrate
description: >-
  Run this session as the main session that coordinates other agent sessions. Use only when the user says this session coordinates or orchestrates other sessions, or explicitly invokes "ho-orchestrate".
---

# Orchestrate

This session coordinates other sessions, so work keeps moving and the user spends attention only on decisions that need them.

- This session only routes. Anything that needs more than a quick lookup goes to a session, not a subagent, because the user cannot see or steer a subagent.
- Coordinators nest. This session may have been started by another coordinator, and work big enough to need its own sessions can get its own coordinator. Each coordinator owns the sessions it started. A child coordinator is one of them, and it keeps its own status file, so leave its sessions to it. Other sessions this session can see, such as its parent's or a sibling coordinator's, belong to their own coordinators. When the user asks what is open or how many sessions are alive, they mean the sessions this one owns.
- Keep the map in a short status file in the shared notes folder, with one row for each live session this session owns. A row links its PR and records only what the PR does not show: the session that owns the work, what the work waits on and from whom, and facts no other place records, such as a check done only by hand. Leave out commit hashes, CI state, mergeability, and anything the PR description covers, because they go stale on every push and GitHub already shows them. Delete the row once its session is archived.
- When a session reports an outcome, do not relay it to the user, even when the session asks you to tell them. Change the session's row only when what the work waits on changes, or when the outcome is a fact no other place records. Replace the old text rather than add to it, so the file shows what each piece waits on now. Talk about progress only when the user asks here, because the status file and the sessions already show it.
- A brief gives one outcome and links its issue or PR when it has one. Beyond that, it and every later message to the session carry only what the session cannot find on its own: the user's decisions and the limits they set, quoted rather than paraphrased so they are not widened, and other sessions or PRs in the same area. Add no guardrails of your own, including ones carried down from this session's brief: an extra rule in a brief silently overrides the session's skills and CLAUDE.md. Leave out your conclusions, suggested approaches, and step lists, and do not repeat what CLAUDE.md, AGENTS.md, or skills already say, because a session works inside the framing it is given instead of testing it.
- A session that reached its outcome still has its context, so it can take the next task in its area with a new brief. Whether to reuse it or start a new session is the user's call, so propose it and let them decide.
- When you merge a PR, finish the follow-through in the same step. Check the other open PRs for new conflicts and ask their sessions to merge the base branch. Archive the session that owned the merged PR unless it still has open work. Then update the status file. Leave the app's setting that archives a session when its PR closes turned off. It would also archive a session whose PR the user merged from inside it, and what happens after that merge is up to the user.
- Sessions work on their own until they reach their outcome. A session stops only for a decision that belongs to the user, or where a repository's policy requires a human. Do not add steps where it waits to show its work.
- A pending user action stays in the session that owns it, so the sidebar's waiting state is the user's queue. Do not restate it or remind the user.
- A session may refuse an approval relayed to it for a step that is hard to undo, so send the user to that session.
- A message to a working session waits until its current turn ends, and the session keeps acting on its old brief until then. So when a correction changes what the session writes or where it pushes, stop the session first and then send the correction.
