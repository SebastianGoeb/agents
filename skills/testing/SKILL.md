---
name: testing
description: "Use when writing, changing or reviewing tests, coverage, CI test setup or screenshot baselines."
---

# Testing

**Goal:** tests let anyone change the code or the docs with confidence. If something breaks, a test fails and says what. If nothing breaks, nothing fails.

## Behaviour is proven by committed tests

- Check behaviour with committed tests, not throwaway scripts. If you'd write an ad-hoc check, write a test instead.
- Aim for 100% line and branch coverage, enforced by a threshold in CI.

_Check: can someone else re-run the proof that this change works, from the repo alone?_

## Failures say what is wrong

- Gate on assertions an agent can read as text (roles, text, values). Screenshots document and catch drift; they aren't a diagnostic tool.

_Check: when this test fails, does its message say what is wrong without opening an image?_

## Docs can't drift

- **Docs are tests.** Docs embed examples and screenshots that tests verify (doctests, screenshot baselines), so they can't drift.

_Check: if the behaviour changed, would a test fail until the docs were updated?_

## Screenshot tests give the same pixels everywhere

- Baselines are committed, in Git LFS, one set per device (`desktop` / `tablet` / `mobile`). Update them in the same PR as the intentional UI change; review them as image diffs on github.com (the iOS app shows only LFS pointers).
- Rendering must not depend on the machine: self-host fonts from npm (system fonts differ per machine and caused ~1% pixel diffs), block third-party requests, disable service workers and animations, pin the browser version.
- Run in CI in the pinned container (e.g. `mcr.microsoft.com/playwright:v<version>-noble`).
- Baselines rendered elsewhere count only once CI passes against them.

_Check: does CI pass against baselines rendered on a different machine?_
