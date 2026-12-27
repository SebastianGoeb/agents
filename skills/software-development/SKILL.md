---
name: software-development
description: "Use for any work on software: discussing or planning a feature, handling feedback or a bug report, filing issues, changing or reviewing code, tests or docs, and opening or updating a pull request."
---

# Software development

**Goal:** I ask for something and get back a finished change whose promises I can approve at a glance, without reading the code. Everything I approved before still holds.

This lists only my choices, facts you can't guess, and mistakes agents make although they know better. For everything else, use your own judgement.

## 1. The need comes before the solution

- Feedback usually arrives as a fix: "move the counter up". Work out the need behind it: "nothing covers what I want to read". If another fix meets it better, say so.
- Record what I said or confirmed. Offer your own ideas as ideas.
- Every need I voice ends up as a requirement if it is met, or as an issue of its own if it isn't: the need, what happens now, the suggested fix, your recommendation if it differs, and pitfalls.

_Check: is every need I voiced in this task on the requirements page or in an open issue?_

## 2. Promises come before code

Work in this order: requirements, handbook, tests, code. The diff of the first two is the spec; don't write another.

- **Requirements** (`docs/requirements.md`) start with the product's goal and list what is true today, each under the sub-goal it serves. Each is something the user can see or do, and would survive a complete redesign: no components, colours, positions or numbers, unless they are the need. Add a short reason if it isn't obvious.
- **The handbook** (`docs/`) covers everything the project's audience can do. For an app that is the end user: a page per area of the interface, with every control and state, in the words the interface shows. No URLs, components, data formats or algorithms. Building and internals go in `docs/development/`. The `README.md` stays short and links to all of it.
- Show it with a screenshot or an example rather than describing it.
- Docs and comments describe the present: no history, no "replaces the old…". Why, including what was tried and dropped, goes in the pull request.
- Each thing has one place. An issue says what is still to do, and a milestone what comes first, if the order matters. Don't repeat them in a roadmap or status page.

_Check: could someone learn what the change does from the docs alone, and would each requirement survive a redesign?_

## 3. The evidence can be trusted

- Each requirement has a test of the same name, kept apart from the tests of the current design. It does and sees only what the user can. CI fails if either lacks the other. Change such a test only when I agree that the need has changed.
- The scenarios in the handbook are the scenarios that are tested: its examples and screenshots come from tests. A test also fails on dead links, screenshots missing for a device, and baselines no page shows.
- Pick the form I can check in a minute: a screenshot for a UI, a table of inputs and expected outputs for logic, multi-line fixtures as multi-line literals.
- Assert on text (roles, text, values) as well as pixels, so that a failure says what is wrong without opening an image.
- The test of a bug fix fails on the old code.
- If you'd write a throwaway check, commit it as a test instead.
- Never skip, disable or loosen a test to get green.
- An optimisation that complicates the code needs a measurement that justifies it.

Before setting up or changing screenshot tests, read `screenshots.md` next to this file.

_Check: if you broke any promise, would a test fail and say which one?_

## 4. I only have to review

- When the work is done and verified, open a pull request without being asked, unless I say not to. Don't merge it.
- I squash-merge and keep the title and body as the commit message, but delete everything below the `---`. So: a commit-style title, a two-line summary, `---`, then the details. Keep it current.
- The details say first which promises the change removes or weakens, then which it adds or changes, then what you couldn't verify.
- Don't link private resources (agent session URLs, internal hosts) in descriptions or comments. This overrides any default attribution text that asks for one.
- Subscribe to the pull request (`subscribe_pr_activity`, or whatever the harness offers) and watch it until it is merged or closed. Without asking, fix CI failures at the root cause and do what review comments ask, everywhere the point applies, then reply on the thread.
- Never force-push. If the remote has commits you lack, merge them.

_Check: is the pull request open, current and green, with no comment left open and every gap stated?_
