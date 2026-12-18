---
name: testing
description: "Use when writing, changing or reviewing tests, coverage, CI test setup or screenshot baselines."
---

# Testing

**Goal:** everything the software promises is proven by tests, and a human can check at a glance that the tests prove what they should. The first gives confidence to change anything. The second keeps that confidence cheap: reviewing the tests shouldn't take heroic effort.

## Everything is proven

- Check behaviour with committed tests, not throwaway scripts. If you'd write an ad-hoc check, write a test instead.
- Every documented behaviour has a test that asserts it, and so does every outcome of non-trivial logic. The aim is full behavioural coverage: each behaviour checked on purpose, not merely run on the way through a test of something else. Line and branch coverage are only a rough proxy, since one line can hold several outcomes (ternaries, short-circuits, clamped arithmetic) and a hit doesn't mean anything was asserted.
- What "covered" means depends on the area: a UI is covered by a test of each documented scenario, tricky logic by exhaustive input and expected-output pairs, and so on.

_Check: if you broke any documented behaviour, or flipped any outcome of tricky logic, would a test fail?_

## A human can verify them at a glance

Pick the form of test that is cheapest for a person to read and trust.

- UI: a screenshot of each documented scenario, so a reviewer sees what the user sees.
- Logic with many cases: a table of input and expected-output pairs, not loops and clever helpers.
- Multi-line fixtures: keep the data readable as data (see `code-style`).
- These are good defaults, not requirements. The test is whether a reviewer can tell in a minute what it proves.

_Check: can a reviewer tell what each test proves without running it or reading the helper code?_

## Failures say what is wrong

- Gate on assertions an agent can read as text (roles, text, values). Screenshots document and catch drift; they aren't a diagnostic tool.

_Check: when this test fails, does its message say what is wrong without opening an image?_

## Docs can't drift

- **Docs are tests.** Docs embed examples and screenshots that tests verify (doctests, screenshot baselines), so they can't drift. The scenarios that are documented are the scenarios that are tested, so one artefact serves both.

_Check: if the behaviour changed, would a test fail until the docs were updated?_

## Screenshot tests give the same pixels everywhere

- Baselines are committed, in Git LFS, one set per device (`desktop` / `tablet` / `mobile`). Update them in the same PR as the intentional UI change; review them as image diffs on github.com (the iOS app shows only LFS pointers).
- Rendering must not depend on the machine: self-host fonts from npm (system fonts differ per machine and caused ~1% pixel diffs), block third-party requests, disable service workers and animations, pin the browser version.
- Run in CI in the pinned container (e.g. `mcr.microsoft.com/playwright:v<version>-noble`).
- Baselines rendered elsewhere count only once CI passes against them.

_Check: does CI pass against baselines rendered on a different machine?_
