---
name: repo-audit
description: "Use when a repo has an open 'Repo audit' issue, when asked to bring a repo up to the standard settings and CI, or when changing audit/policy.json."
---

# Repo audit

**Goal:** every repo meets the same baseline (merge settings, CI, formatting, coverage, badge), so any repo can be worked on the same way, and every deviation is deliberate and written down. A weekly audit (`audit/`) opens one issue per repo that falls short; this skill is how to close it.

## Findings are fixed, not silenced

The issue lists each failing check with its fix. Make the repo comply.

- **Settings** (`squash-merge`, `squash-message`, `delete-branch`): run the `gh api` command from the issue. `linear-history` is a branch ruleset; set it up in the repo's settings.
- **CI** (`pr-workflow`, `format-check`, `coverage-threshold`): add the step to the repo's PR workflow, following `code-style` and `testing`. A coverage threshold the code doesn't meet yet is raised in the same PR that adds the missing tests, not lowered to pass.
- **`ci-badge`**: the workflow status badge goes below the README title.

_Check: does `GITHUB_TOKEN=… node audit/src/main.mjs --dry-run --repo <name>` (in the agents repo) report the repo as passing?_

## Exceptions are deliberate

A repo that genuinely differs (no CI, a private repo that can't have branch rules) is exempted in `audit/policy.json` with a reason, through a PR in the agents repo. Don't add one to make an issue go away; ask the user first if the repo might simply not be finished.

_Check: could someone reading the reason tell why the repo is different?_

## The issue closes itself

Don't close an audit issue by hand. The next audit closes it once the checks pass, or run the audit's workflow from the Actions tab to close it now.

_Check: does the issue reference the PR that fixes it, and is it left open for the audit to close?_
