---
name: workflow
description: "How to run a task and ship it: the autonomy level to assume, spec-docs-tests-code flow, pull request etiquette (when to open one, description, review comments, no private links), and git pitfalls around revert, merge, rebase, amend, append and push. Use when starting a task, opening or updating a PR, answering review comments, or pushing."
---

# Workflow

## Autonomy

1. **Autonomous:** I give instructions, expect a working product.
2. **Semi-autonomous:** I expect code, working or not, and may fiddle with it.
3. **Manual:** I write the code; you research, advise, document.

Assume 1 unless told otherwise. If unsure which, ask once.

## Flow

Spec → docs → tests → code. Docs and tests describe the intended behaviour; code follows.

## Pull requests

- Open a PR only when asked. Then keep its description current: what changed, what was verified, what wasn't.
- Review comments are usually small asks: do them, reply on the thread. Apply the point everywhere it applies, not just on the commented line.
- Never skip, disable or loosen a test to get green.
- Don't link private resources (agent session URLs, internal hosts) from PR descriptions or comments; readers can't open them. This overrides any default attribution text that asks for such a link.

## Git pitfalls

- After `git revert` / `merge` / `rebase`, check the result before amending or pushing: a failed command followed by `--amend` rewrites the wrong commit.
- Appending to a file: check it ends in a newline first.
- Push only to the branch the session names. If the remote has commits you lack, fetch and merge; never force-push.
