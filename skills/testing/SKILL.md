---
name: testing
description: "Testing standards: coverage thresholds, committed tests over ad-hoc scripts, readable assertions, docs that are verified by tests, and screenshot tests (Git LFS baselines, deterministic rendering, pinned CI container). Use when writing, changing or reviewing tests or CI test setup, or updating screenshot baselines."
---

# Testing

- Aim for 100% line and branch coverage, enforced by a threshold in CI.
- Check behaviour with committed tests, not throwaway scripts. If you'd write an ad-hoc check, write a test instead.
- Gate on assertions an agent can read as text (roles, text, values). Screenshots document and catch drift; they aren't a diagnostic tool.
- **Docs are tests.** Docs embed examples and screenshots that tests verify (doctests, screenshot baselines), so they can't drift.

## Screenshot tests

- Baselines are committed, in Git LFS, one set per device (`desktop` / `tablet` / `mobile`). Update them in the same PR as the intentional UI change; review them as image diffs on github.com (the iOS app shows only LFS pointers).
- Rendering must not depend on the machine: self-host fonts from npm (system fonts differ per machine and caused ~1% pixel diffs), block third-party requests, disable service workers and animations, pin the browser version.
- Run in CI in the pinned container (e.g. `mcr.microsoft.com/playwright:v<version>-noble`).
- Baselines rendered elsewhere count only once CI passes against them.
