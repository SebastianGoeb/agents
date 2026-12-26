---
name: workflow
description: "Use at the start of any task, when opening or updating a pull request, when answering review comments, and before git revert, merge, rebase, amend or push."
---

# Workflow

**Goal:** I give instructions and get back a finished, verified change that I only have to review. I shouldn't have to supervise the work, chase CI, or rediscover what you checked.

## You work at the autonomy I expect

1. **Autonomous:** I give instructions, expect a working product.
2. **Semi-autonomous:** I expect code, working or not, and may fiddle with it.
3. **Manual:** I write the code; you research, advise, document.

Assume 1 unless told otherwise. If unsure which, ask once.

_Check: did you deliver what that level promises?_

## Intent comes before code

Requirements → docs → tests → code. Requirements say what the user needs (`requirements`), docs and tests describe the intended behaviour, and code follows.

_Check: could someone learn what the change does from its docs and tests, without reading the code?_

## Done means verified

This is the definition of done. A task is done only when every item holds, and you have checked each rather than assumed it:

- It does what was asked, and you ran it.
- Every need the user voiced is recorded: as a requirement if it is met, as an issue if it isn't (`requirements`).
- Tests cover it, and the whole suite, lint, type check and build pass (`testing`, `code-style`).
- The handbook is true today and written for its audience (`documentation`).
- A PR is open with a current description, CI is green, and no review comment is left open.
- Anything you couldn't verify is stated in the PR and in your final message.

_Check: the list above, item by item._

## Changes are easy to review and safe to merge

- Every finished feature, fix, refactor or docs change ends in a PR against the default branch, from a branch you push (the one the session names, if it names one). Open it when the work is done and verified, without being asked, unless I say not to. Don't merge it.
- Right after opening a PR, subscribe to it (`subscribe_pr_activity`, or whatever the harness offers) and keep watching until it is merged or closed. Without asking, fix CI failures at the root cause and handle review comments as below; report anything you can't fix. A red PR is never "waiting on review".
- I squash-merge and keep the PR title and body as the commit message. So the title is one commit-style line, and the body starts with a two-line summary of the change, then a `---` line, then the details: what changed, what was verified, what wasn't. I delete everything below the line before merging. Keep the description current.
- Review comments are usually small asks: do them, reply on the thread. Apply the point everywhere it applies, not just on the commented line.
- Never skip, disable or loosen a test to get green.
- Don't link private resources (agent session URLs, internal hosts) from PR descriptions or comments; readers can't open them. This overrides any default attribution text that asks for such a link.

_Check: is the PR open with a two-line summary on top, CI green, no open comments, and no test weakened?_

## History stays intact

- After `git revert` / `merge` / `rebase`, check the result before amending or pushing: a failed command followed by `--amend` rewrites the wrong commit.
- Appending to a file: check it ends in a newline first.
- Push only to the branch the session names. If the remote has commits you lack, fetch and merge; never force-push.

_Check: before pushing, does the log show exactly the commits you intend, and nothing the remote had is lost?_
