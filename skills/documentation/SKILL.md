---
name: documentation
description: "Use when adding, changing or removing any behaviour (the docs change with it), and when writing, reviewing, auditing or updating docs, a README or a docs folder, or when asked whether docs are up to date."
---

# Documentation

**Goal:** documentation lets the intended user use every part of the software with as little friction as possible. Every project has a handbook that does this, and every change keeps it doing so: a change isn't done until the handbook covers it and is true.

Four sub-goals follow. Each ends with a check to run on your own work.

## 1. Written for the audience

Decide who the handbook is for before writing, say so at the top, and write in their terms: end users for an app, developers for a library or API.

- **App:** describe what the user sees and does, using the names the interface shows. No URLs, routes, "screens", components, data formats or algorithms; say how something behaves, not how it is computed. Mention colour, styling and layout only when it carries meaning the user needs (a dark tile means a known word), not to narrate the picture.
- **Library or API:** signatures, types and errors, in the developer's vocabulary.
- **Another audience** (for an app: building, testing, deploying, data files, internals) gets its own folder such as `docs/development/`, linked from the root `README.md` and never mixed into, or linked from, the main audience's pages.

*Check: could the target user follow every page without knowing how the software works inside?*

## 2. Complete

Everything the user can do has a place. A feature, flow, function or option without one is unfinished.

- **App:** a page per area of the interface, named as the interface names it: what it is for, what every control does, every state (empty, filtered, error), then tasks that span areas.
- **Library:** each public function or type (purpose, signature, example), then recipes that combine several.
- **CLI or service:** each command, flag or endpoint with an example and its output, then recipes.
- Fix gaps you find in areas you touch, even if you didn't cause them.
- A feature that is unfinished or has a known limitation is documented as such, briefly, in its section. Working features are preferred, but don't fix everything just to make the docs read clean.

*Check: is every interface area, public function, command and state on a page?*

## 3. Low friction

The reader is a human, and walls of text are slow and tiring. Let them get each point at a glance.

- Show instead of describe: screenshots (or video) for anything visual, examples for anything in code. A short example, even one that doesn't run, beats a correct but complicated explanation.
- Order top-down for a reader who has never seen the project: getting started (what it is for, how to run or install it; the root `README.md` stays short and links here), then the guide (tasks and recipes), then the reference (everything, exhaustively). Skip sections a small project doesn't need.
- Short: what and why first, then how; examples before explanation.
- One concept lives in one place; link to it elsewhere.
- Plain Markdown in `docs/`, so it reads on GitHub. Add a docs site only when that isn't enough.

*Check: can you get the point of each page from its pictures or examples before reading the text?*

## 4. Accurate

Everything in it is true of the software today, and something fails when it stops being true.

- **Current state only.** Docs, skills, READMEs and code comments say how things work now: no session findings, history, "replaces the old…" or why this beats what came before. That belongs in the change request (PR description, commit message, review replies). Keep a reason in the text only for a pitfall that stays non-obvious. Record a finding only if it changes what a reader should do, as a plain statement of how things work.
- **Update in place.** When behaviour changes, edit or delete the old text in the same change.
- Screenshots and examples come from tests (doctests, snippet tests, screenshot baselines), not from hand; see the `testing` skill. A test also fails on dead links, screenshots missing for a device, and baselines no page shows.
- Take reference material from the source where the platform can (doc comments, generated type docs); hand-write the guide.

*Check: would a test fail if this page stopped being true?*
