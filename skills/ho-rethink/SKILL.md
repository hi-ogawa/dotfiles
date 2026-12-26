---
name: ho-rethink
description: >-
  Re-evaluate a position the agent is anchored on, such as an implementation defended by its spec, from evidence and first principles. Use only when the user explicitly invokes "ho-rethink".
---

# Rethink

## Re-evaluate

Set aside where the current choice came from. A spec, plan, or earlier draft written before the implementation, especially one written by an agent, is an earlier guess about the problem, not an authority over it, and so is a conclusion reached earlier in the session. Restate the problem from the code, the evidence, and the user's actual requirements, and judge the choice from that alone. Report the restated problem and the verdict.

## Fresh Eye

When the user asks for a fresh review, or the same position has survived several rounds, delegate to a fresh subagent instead. Give it only the target, the deliverable, the user's explicit requirements, and the neutral facts needed to read the target. Do not pass the spec's rationale, prior drafts, rejected alternatives, earlier reviews, or the session's own conclusions, and do not hint at a preferred answer. Treat its result as an independent perspective, verify its factual claims, and report where it disagrees with the earlier position.
