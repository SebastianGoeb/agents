---
name: code-style
description: "Code style rules: follow the project's formatter and linter, multi-line test fixtures, comments explain why, explicit over implicit environment behaviour. Use when writing or editing code or tests, before committing."
---

# Code style

- Follow the project's formatter, linter and conventions. Run them before committing.
- Multi-line fixtures in tests (TSV, JSON, ...): use multi-line template literals, not `\n`-joined strings.
- Comments say why, not what.
- Prefer explicit over implicit when behaviour depends on the environment (e.g. name the font, don't inherit the system default).
