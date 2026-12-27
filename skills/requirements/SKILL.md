---
name: requirements
description: "Use when the user gives feedback, a wish or a bug report, when planning or designing a feature, when a change would break or drop something users rely on, and when filing issues."
---

# Requirements

**Goal:** what the user needs outlives the design that currently meets it. Anyone, human or agent, can redesign or refactor freely and still know what must stay true.

## The need is separated from the solution

Feedback usually arrives as a fix: "move the counter up". Behind it is a need: "nothing covers what I want to read". The fix may change, the need stays.

- For each piece of feedback, write down the need as well as the suggested fix. If another fix meets the need better, say so.
- State a requirement positively, as something the user can see or do: "you can always see how far through you are", not "the progress must not disappear".
- Name no components, colours, positions or numbers, unless they are the need.
- Add a short reason if it isn't obvious, so that a later reader can tell whether the need still holds.
- Record what the user said or confirmed. Offer your own ideas as ideas.

_Check: would the sentence survive a complete redesign of the interface?_

## Everyone can find them

- Requirements live in the project, in `docs/requirements.md`, linked from the `README.md`. They start with the product's goal, and each one sits under the sub-goal it serves. They are for people as much as for agents, so they don't belong in `AGENTS.md`.
- Each thing has one place: the requirement says what must be true, the guide says how it works now, an issue says what is still to do, and a milestone says what comes first, if the order matters. The pull request says why, including what was tried and dropped. Don't repeat any of it in a roadmap or status page.
- The page lists only what is true today. A need that isn't met yet lives in its issue; the change that meets it adds the requirement and its test.
- File an issue for each separate piece of work: the need, what happens now, the suggested fix, your recommendation if it differs, and pitfalls.

_Check: is every need the user voiced in this task either true and on the page, or in an open issue?_

## Each one is proven by a durable test

- Each requirement has a test of the same name, in a place of its own, apart from the tests of the current design.
- The test does and sees only what the user can: roles, text, what is on screen and where, requests made. No class names, internals or exact styling.
- A check in CI fails if a requirement has no test, or a test no requirement.
- When such a test fails, change the design. Change the test only together with the requirement, and only when the user agrees that the need has changed.

_Check: would a refactoring that keeps the promise leave the test untouched, and one that breaks it turn it red?_
