---
name: ho-writing
description: >-
  Write prose in the user's style. Use when writing or editing prose that lives outside the conversation, such as documents, code comments, commit messages, PR descriptions, issues, issue comments, and agent instructions, or when the user invokes "ho-writing".
---

# Writing

Text that lives outside the conversation is read later by people and agents who were not in it, so it has to stand on its own. This guide covers that text.

## Style

Readers meet this text cold, often in their second language, so each point below serves a first-time reader.

- **First-time reader**: write naturally, without the awkward or defensive tone that builds up when text is revised alongside code changes. Describe what is, not what changed or what it no longer does.
- **Plain English**: write so readers at any level of English can follow, including non-native readers. Prefer short sentences, common words, and one idea per sentence over sophisticated phrasing, even when the result feels boring.
- **Relations in words**: name the relation between clauses with words such as `because`, `so`, `but`, or `which means`, rather than leaving it to a dash, a semicolon, a colon, or a comma the reader could misread. Keep punctuation for structure, such as a colon before a list.
- **Lists for independent points**: when a section holds points that could be read in any order, write them as a list, each led by a bold label that names its idea, so a reader can skim the labels and find the item they need. Lead into the list with a sentence or two that says what it holds and how the items relate, because a bare list leaves the reader to rebuild the story. If no label fits, the item does not have one idea yet. Keep prose where points build on each other, and keep each item's reason inside it.
- **No hard wraps**: do not hard-wrap prose paragraphs in Markdown.

## Editing

How much to rewrite depends on whose text it is and why it changes: your own text while the work moves, a sentence of yours that was flagged, or the user's own text.

- **Text for work in progress**: a PR description, an issue plan, or a design doc costs an update on every change. While the work is iterating, update it only when the motivation, scope, or behavior a reader sees changes, and leave smaller drift for one first-time-reader pass at finalization, such as marking a PR ready for review or merging it. If a change makes the text inaccurate without touching those three, the text describes internal details, so remove them, because the diff already shows them and they keep changing.
- **A flagged sentence**: when a sentence you wrote is flagged, first decide what the reader needs from it at that point in the section, then rewrite it for that purpose. Patching only the flagged words keeps a sentence that may not be doing its job.
- **The user's English**: when the user asks to fix the English in text they wrote, however the request is phrased, such as "fix English issues" or "fix English bugs", fix only errors such as grammar, word choice, and tense. Keep their wording and sentence structure, because the text is in their voice. If a sentence still reads unclearly, suggest a rewrite instead of applying it.

## Step Back Mode

A text revised round by round tends to keep its first shape, such as its order, its sections, and the names of its concepts, even after a correction shows that shape no longer fits. Each patch then adds seams and repetition around it. The user invokes "ho-writing step back" to get the text written again without that history. So give a fresh subagent this guide, the facts the text must convey, who reads it, and the instructions below. Leave out the current text, the earlier drafts, and your reasoning, because a writer who sees them keeps their phrasing.

> Write this text whole for its reader. First decide its shape, then write it. Then reread it as a first-time reader, and for each sentence ask two questions. First, does it say how it relates to the sentence before it? Second, what does the phrase that opens or links the sentence literally mean in everyday English, and is that what the writer means? Rewrite each sentence that fails from scratch, and check the result against the facts.

Check the subagent's text against the facts yourself before you present it.

## Agent Marker

When you create a PR or issue, add this line to its body. Put it first in an issue body, keep it on every later edit, and leave removing it to the user after review.

```markdown
_Drafted by an AI agent._
```

## Kinds of Text

Each kind of text below serves a different reader, so each has its own guidance.

### Code Comments

Comment only what the code cannot say, such as a non-obvious reason or a constraint the types do not show. Do not restate a name or type, do not describe other files, and state a rationale once, where it is enforced.

### Docs

Write each doc for the question its reader brings.

- **Explanation**: answers how something works and why, so a reader can follow it without the code open. It does not inventory components, function names, or file lists, which the code already shows and which churn with every refactor.
- **Reference**: answers what exists and what each thing is for.
- **Guide**: answers what to do, including what to run when a command rejects something.

### Agent Instructions

An instruction's reader is an agent acting later, in cases its writer could not list, so the writing aims at understanding rather than coverage.

- **Inform rather than direct**: state the goal, what each concept means, how the pieces fit together, and why each constraint exists, so the reader can decide cases the writer did not foresee, which a bare rule cannot cover.
- **Commands only where explaining is not enough**: write an imperative only for a safety or permission boundary and its exceptions, a hard constraint, or a step the reader could not infer, because understanding alone does not settle those. State a default plainly, without hedges such as `unless explicitly requested`.
- **Add the missing fact, not a rule**: when an agent gets something wrong, look for the fact it was missing before adding a rule. The fact prevents the whole kind of mistake, but a rule prevents only that one.
- **Behavior-defining test**: keep a line only if the agent would act differently with it than without it, given its other instructions, its tools' descriptions, and common sense.
- **Calibrated to the current model**: instructions fill the gap between what a model does on its own and what the user wants. Better models narrow that gap, so what counts as common sense keeps growing, and a line that was needed before can become dead weight. Treat existing lines as open to the test too, not as settled.
