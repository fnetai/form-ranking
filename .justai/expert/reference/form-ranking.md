---
tags:
  - form-ranking
  - form
  - question
  - ranking
  - order
  - ux
  - typeform
  - flownet
  - reference

summary: |
  The reference for `@fnet/form-ranking`: the Flownet form for a question that is answered
  by putting things in order. The person picks the options one after another; the first is
  number 1. The answer is the list of the ranked values, the first one first. The document
  covers how a person ranks, the step in a flow and its result, every key of `input`, all
  options or a top few (`max`, `min`), moving a ranked option, the keyboard, what a screen
  reader hears, the limits and the symptoms.

queries:
  # Questions
  - "How do I ask someone to put things in order in a flow?"
  - "What is @fnet/form-ranking?"
  - "How do I ask for a ranking in a form?"
  - "How do I ask for a top three of a longer list?"
  - "What does a ranking question give back to the flow?"
  - "How does a person change the order in a ranking question?"
  - "Can a ranking be answered with the keyboard?"
  - "Does the ranking form have drag and drop?"
  - "Which Typeform question type does form-ranking cover?"

  # Noun/keyword phrases
  - "@fnet/form-ranking"
  - "form: npm:@fnet/form-ranking"
  - "ranking question"
  - "input options required min max value"
  - "top three"
  - "answer list in order"
  - "Alt arrow moves the row"

  # Imperative/task forms
  - "Ask which of four things matters most"
  - "Ask for the three favourites of a list, in order"
  - "Start a ranking with an order the person gave before"
  - "Read the first choice of a ranking in a later step"

  # Symptoms
  - "Please put all of them in order."
  - "Please rank at least 2."
  - "an option of the ranking cannot be picked"
  - "the answer of the ranking is an empty list"
---

# `@fnet/form-ranking`

The reference for `@fnet/form-ranking` 0.1.2, on `@fnet/react-layout-asya`
0.2.5, built with the Flownet CLI after 1.28.0. Each statement is a test in
`tests/ranking.test.mjs`, which picks and moves the options in a DOM. The form was also gone
through by hand in Chrome and looked at in three sizes (see "Looking at it").

## What it is for

Some questions are not answered with one thing or a few, but with an order: which of these
matters most to you, which next. This form asks for that. It is the frame of a screen
(`@fnet/react-layout-asya`) with a list in it.

## How a person ranks

The person picks the options one after another, as one would say them: this first, then
this.

- **The first one picked is number 1**, the next number 2. Its number stands in the small
  box before its words.
- **What is ranked stands at the top**, in its order. What is not ranked yet stands under
  it, in the order the options were given.
- **Picking a ranked option again** takes its number away. The ones after it move up.
- **A ranked option moves a place** up or down with the two buttons beside it (↑ ↓). The
  first has nowhere to go up, the last nowhere to go down: those buttons are there and off.

There is nothing to drag. A pick is one touch, a move is one touch, and both are the same
on a phone, with a mouse and with the keyboard.

## In a flow

```yaml
main:
  steps:
    - matters:
        form: npm:@fnet/form-ranking
        props:
          title: What matters most to you?
          description: Pick them in order.
          input:
            options: [Price, Quality, Speed, Support]
            required: true
        result: order                  # ['Speed', 'Price', 'Support', 'Quality']

    - finish:
        return:
          first: e::v::order[0]
          order: v::order
```

The person ranks, then sends with the button (`OK` unless `controls` says otherwise) or with
Enter. The answer is the result of the step (`result:`, from the Flownet CLI after 1.28.0).

## `input`

| Key | Is |
| --- | --- |
| `options` | the list. Each is a text, or `{ value, label, description }` |
| `required` | `true`: every option has to be ranked. With `max`: that many |
| `min` | the least number that has to be ranked |
| `max` | the most that can be ranked: a top three of a longer list |
| `value` | the order to start with: a list of values |
| `labels` | the words the form says itself: `up`, `down`, `ranked`, `unranked` |
| `messages` | the words to say: `required`, `min` |
| `hint` | the words beside the button, or `false` for none |
| `onChange` | called with `{ value }`, the order, at each change |

An option written as a text is its own value. As an object, `value` is what the flow gets
and `label` what the person reads; `description` is a second, smaller line.

The other props are those of the frame: `title`, `description`, `controls`, `progress` and
so on.

## The answer

A list: the values of the ranked options, the first one first. Options that were not ranked
are not in it.

- Without `required` and `min`, an order with nothing in it can be sent: the answer is `[]`.
- A value in `value` that is not an option, or is there twice, is left out.

## All of them, or a top few

| `input` | Asks for | Says when it is not met |
| --- | --- | --- |
| `required: true` | every option | `Please put all of them in order.` |
| `max: 3` | at most three; fewer can be sent | |
| `max: 3`, `required: true` | exactly three | `Please rank at least 3.` |
| `min: 2` | at least two | `Please rank at least 2.` |

With `max`, when that many are ranked the rest cannot be picked: they are drawn pale and are
said to be disabled. Giving a number back opens them again.

`messages.required` and `messages.min` give other words; `{n}` in `min` is the number.

The same is said when nothing is ranked at all. (In 0.1.1 an order with nothing in it was
sent without a word, also with `required` or `min`: the frame does not ask a form about an
empty answer. Found by a flow that asked for at least one; fixed in 0.1.2.)

## The keyboard

| Key | Does |
| --- | --- |
| ↑ ↓ | go to the row above or below (from the first up is the last) |
| Space | rank the row, or take its number away |
| Enter | on a row that is not ranked: rank it. On a ranked row: send |
| Alt with ↑ or ↓ | move a ranked row a place |
| Tab | to the move buttons and on to the button that sends: they are buttons of the page (read from the markup, not tried) |

A row that moved keeps the keyboard: it is still the one that has the focus after it
changed its place.

## What a screen reader hears

- The list is a group with the title of the question as its name.
- Each option is a checkbox, checked when it is ranked. Its name is its words, with its
  number before them when it has one: `2. Price`.
- The move buttons are named `Move Price up` and `Move Price down`.
- After each change it is said what happened: `Price is number 2.`, `Price is not ranked.`

`labels` gives other words for these four (`up`, `down`, `ranked`, `unranked`); `{label}` is
the words of the option and `{n}` its number.

This is read from the accessibility tree of the page in Chrome. A screen reader was not
run.

## Limits

- **No dragging.** An option is picked and moved by touching, not by dragging it.
- **No pictures** in the options, and no option that is typed.
- **Up to as many options as fit a screen comfortably.** With twenty, ranking all of them
  is a long question; `max` asks for the top few.
- Not measured: a screen reader, a real phone, dark mode on a device.

## Symptoms

| Symptom | Cause | Do |
| --- | --- | --- |
| `Please put all of them in order.` | `required: true` and an option is not ranked | rank the rest; or use `max` or `min` to ask for fewer |
| `Please rank at least 2.` | `min`, or `required` with `max`, and fewer are ranked | rank more |
| an option cannot be picked and is pale | `max` are ranked already | give a number back, then pick it |
| the answer is `[]` | nothing was ranked, and nothing asked for it | `required: true` or `min` |
| the answer is `[]` although `required` or `min` is set | `@fnet/form-ranking` 0.1.1 | 0.1.2 or later |
| the answer has the labels, not short values | the options are texts | write them as `{ value, label }` |

## Looking at it

`frun look` builds the demo page and serves it: `?show=all` ranks four, `?show=top` a top
three of six, `?show=start` starts with an order and has second lines. Looked at in Chrome
at 390×844, 320×568 and 1280×800; the top three was picked, moved and sent by hand.

## Tests

`fnode build`, then `frun test`: `tests/ranking.test.mjs` runs on the built package with
React and a DOM (jsdom) from the workspace of the project, where `frun test` runs them.
