---
name: documentation
description: "Use when adding, changing or removing any behaviour (the docs change with it), and when writing, reviewing, auditing or updating docs, a README or a docs folder, or when asked whether docs are up to date."
---

# Documentation

## Goal

Every project has a **handbook**: the docs of a polished library or app, written for the people who use it. It always describes how the thing works **now**, completely and in the present tense. It is never a diary, a changelog or a record of what went wrong.

Documentation is part of done. A feature, flow, function or option without a place in the handbook is unfinished, and a change that makes the handbook wrong isn't done until the handbook is fixed. Humans skip this; agents don't.

## Audience

Decide who the handbook is for before writing, say so at the top, and write in that reader's terms.

- **App:** its end users. Describe what they see and do, using the names the interface shows: what each control does and how to get things done. No URLs or routes, "screens", components, state, data formats or algorithms. Say how something behaves for the user ("the 300 most common words"), not how it is computed.
- **Library or API:** developers. Signatures, types, runnable code, errors.
- **Anything for a different audience** (building, testing, deploying, data files, internals) goes in its own clearly marked section or folder, linked from the end of the index. It never appears in the main audience's pages.

## Structure

One handbook per project, written top-down for a reader who has never seen it, in this order:

1. **Getting started:** what it is for, who it is for, how to run or install it. The root `README.md` stays short and links to the handbook.
2. **Guide:** how to get things done, as flows and recipes ("how do I…").
3. **Reference:** every control, function, command or option, exhaustively, one place each.
4. **Maintaining** (only if the project takes contributions): how to build, test and update the project and the handbook itself. This is for the second audience and lives in its own folder (below).

That is the user guide: it is the body of the handbook, not a separate document. Don't create separate guides by default. Material for a second audience (for an app: the people who build and maintain it) is the only exception; it gets its own folder under the same docs folder, e.g. `docs/development/`, with one index for both.

Shape by kind of project:

- **App:** a page per area of the interface, named as the interface names it. For each: what it is for, what every control and menu does, every state (empty, filtered, error, open), then the tasks that span areas.
- **Library:** install and quickstart, then each public function or type (what it is for, signature, a runnable example), then recipes that combine several into something bigger.
- **CLI or service:** each command, flag or endpoint with an example and its output, then recipes.

Don't create empty sections for the sake of the list. A small project may need a README and two pages.

## Content rules

- Describe behaviour and intent. Don't record what a session happened to find, who asked, or how a bug was fixed. Docs show the true state: a feature that is unfinished, experimental or has a known limitation or bug is documented as such, briefly, in its section. Working features are preferred, but don't fix everything just to make the docs read clean.
- Persistent text (docs, skills, READMEs, code comments) says how things are done now, and nothing about what came before. No "now better than…", "replaces the old…" or "unlike before", and no case for why the current way beats the previous one. That belongs in the change request: the PR description, commit message and review replies. Give a reason in the text itself only for a pitfall that stays non-obvious.
- A finding belongs in the handbook only if it changes what a reader should do, and then as a plain statement of how things work ("the setting isn't remembered after a reload"), in the section where the reader needs it.
- When behaviour changes, update or delete the old text in the same change. Never append a "new" section next to an outdated one. One concept lives in one place; link to it elsewhere.
- Lead with what and why, then how. Examples before explanation. Short, no walls of text.
- When you touch an area and find it undocumented or wrong, fix the handbook, even if you didn't cause the gap.

## Keep it true

- Make docs verifiable: runnable examples (doctests, snippet tests) and screenshots produced by tests, not taken by hand. See the `testing` skill: docs are tests.
- Check the handbook mechanically too: a test that fails on dead links, screenshots missing for a device, or baselines no page shows.
- Take reference material from the source where the platform can (doc comments, generated type docs) rather than retyping it. Hand-write the guide.
- Plain Markdown in `docs/`, so it reads on GitHub with no tooling. Add a docs site only when that is not enough.
