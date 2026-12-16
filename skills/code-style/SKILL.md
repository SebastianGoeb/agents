---
name: code-style
description: "Use when writing or editing code or tests, and before committing."
---

# Code style

- Follow the project's formatter, linter and conventions. Run them before committing.
- Multi-line fixtures in tests (TSV, JSON, ...): use multi-line template literals, not `\n`-joined strings.
- Comments say why, not what.
- Prefer explicit over implicit when behaviour depends on the environment (e.g. name the font, don't inherit the system default).
