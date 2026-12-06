---
tags:
  - form-ranking
  - flownet
  - index
  - form
  - ux

summary: |
  The index for `@fnet/form-ranking` (repo `fnetai/form-ranking`): the Flownet form for a
  question answered by putting things in order. It names the reference document, the tests
  and the demo page.

queries:
  # Questions
  - "What is the fnetai/form-ranking repo?"
  - "Where is the documentation of @fnet/form-ranking?"
  - "Which version of @fnet/form-ranking do these documents describe?"

  # Noun/keyword phrases
  - "Index of @fnet/form-ranking documents"
  - "fnetai/form-ranking documents"

  # Imperative/task forms
  - "Find the document for a ranking question"
---

# `@fnet/form-ranking`

The Flownet form for a question that is answered by putting things in order: which matters
most, which next. The person picks the options one after another, and the answer is the
list of their values, the first one first. It is the frame of a screen
(`@fnet/react-layout-asya`) with a list in it.

The documents describe `@fnet/form-ranking` 0.1.1, the first release, on
`@fnet/react-layout-asya` 0.2.5, built with the Flownet CLI after 1.28.0.

## Documents

| Document | Holds |
| --- | --- |
| `expert/reference/form-ranking.md` | the reference: how a person ranks, the step in a flow and its result, every key of `input`, all of them or a top few, moving a ranked option, the keyboard, what a screen reader hears, limits, symptoms |

## Sources

| Folder | Holds |
| --- | --- |
| `src/` | `index.js`: the form |
| `tests/` | `ranking.test.mjs`: options picked and moved in a DOM, and sent |
| `app/` | a demo page with three forms |
