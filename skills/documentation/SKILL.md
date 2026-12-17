---
name: documentation
description: "Use when adding, changing or removing any behaviour (the docs change with it), and when writing, reviewing, auditing or updating docs, a README or a docs folder, or when asked whether docs are up to date."
---

# Documentation

**Goal:** every project has a handbook, the docs of a polished app or library, written for the people who use it.

**Done:** a reader can do everything the product supports using only the handbook, in their own terms, and everything in it is true today. This applies to every change: a feature, flow, function or option without a place in the handbook is unfinished, and a change that makes the handbook wrong isn't done until the handbook is fixed.

## Audience and shape

Decide who the handbook is for before writing, say so at the top, and write in their terms.

- **App:** its end users. One page per area of the interface, named as the interface names it: what it is for, what every control does, every state (empty, filtered, error), then tasks that span areas. Describe what the user sees and does; no URLs, routes, "screens", components, data formats or algorithms. Mention colour, styling and layout only when it carries meaning the user needs (a dark tile means a known word), not to narrate the picture.
- **Library or API:** developers. Install and quickstart, then each public function or type (purpose, signature, runnable example), then recipes that combine several.
- **CLI or service:** each command, flag or endpoint with an example and its output, then recipes.

Order, top-down for a reader who has never seen the project: getting started (what it is for, how to run or install it; the root `README.md` stays short and links here), then the guide (tasks and recipes), then the reference (everything, exhaustively, one place each). Skip sections a small project doesn't need.

Material for another audience (for an app: building, testing, deploying, data files, internals) goes in its own folder such as `docs/development/`, linked from the root `README.md` and never mixed into, or linked from, the main audience's pages.

## Rules

- **Current state only.** Docs, skills, READMEs and code comments say how things work now: no session findings, history, "replaces the old…" or why this beats what came before. That belongs in the change request (PR description, commit message, review replies). Keep a reason in the text only for a pitfall that stays non-obvious. Record a finding only if it changes what a reader should do, as a plain statement of how things work.
- **True state.** A feature that is unfinished or has a known limitation is documented as such, briefly, in its section. Working features are preferred, but don't fix everything just to make the docs read clean.
- **Update in place.** When behaviour changes, edit or delete the old text in the same change. One concept lives in one place; link to it elsewhere.
- **Fix gaps you find** in areas you touch, even if you didn't cause them.
- **Short.** What and why first, then how. Examples before explanation.

## Keep it true

- Examples and screenshots come from tests (doctests, snippet tests, screenshot baselines), not from hand. See the `testing` skill.
- A test fails on dead links, screenshots missing for a device, or baselines no page shows.
- Take reference material from the source where the platform can (doc comments, generated type docs); hand-write the guide.
- Plain Markdown in `docs/`, so it reads on GitHub. Add a docs site only when that isn't enough.
