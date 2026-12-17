---
name: code-style
description: "Use when writing or editing code or tests, and before committing."
---

# Code style

**Goal:** the next reader, human or agent, can understand and change the code without asking its author, and it behaves the same on every machine.

## It matches the project

- Follow the project's formatter, linter and conventions. Run them before committing.

_Check: do the formatter and linter pass clean?_

## It explains itself

- Comments say why, not what.
- Multi-line fixtures in tests (TSV, JSON, ...): use multi-line template literals, not `\n`-joined strings, so the data reads as data.

_Check: could a new reader tell why each non-obvious line exists, without asking or digging through history?_

## It behaves the same everywhere

- Prefer explicit over implicit when behaviour depends on the environment (e.g. name the font, don't inherit the system default).

_Check: does the result depend on anything about this machine that the code doesn't name?_
