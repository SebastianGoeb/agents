# Repo audit

Keeps every one of your GitHub repos on the same baseline. Once a week it checks each repo, and a repo that falls short gets **one issue** listing what is missing and how to fix it. Fix whenever you like: the issue stays open without nagging and closes itself once the next audit passes. A new or old repo that doesn't comply yet is handled the same way.

For the person who owns the repos. Agents fixing a finding load the `repo-audit` skill.

```
✗ chinese-chart: coverage-threshold, ci-badge, issue created
✓ agents: all checks pass
```

## The checks

Every check applies to every repo. Exempt a repo from a check in [`policy.json`](policy.json).

| Check | Passes when |
|---|---|
| `squash-merge` | Squash merging is enabled. |
| `squash-message` | Squash commits take the PR title and description. |
| `delete-branch` | Merged branches are deleted automatically. |
| `linear-history` | A ruleset or branch protection on the default branch requires linear history. |
| `pr-workflow` | A workflow in `.github/workflows` runs on `pull_request`. |
| `format-check` | CI or the project scripts check formatting (`prettier --check`, `format:check`, `cargo fmt --check`, `ruff format --check`, `black --check`, `gofmt -l`, Spotless, Biome, ...). |
| `coverage-threshold` | CI or the project config enforces a coverage threshold (vitest `coverage.thresholds`, jest `coverageThreshold`, `--cov-fail-under`, Node's `--test-coverage-lines`, JaCoCo, Codecov, ...). |
| `ci-badge` | The README shows a workflow status badge. |

The CI checks read the workflow files, the README, and the usual project config at the repo root (`package.json`, `vite`/`vitest`/`jest` config, `pyproject.toml`, `Makefile`, ...). They look for those commands as text, so a repo that does the same thing another way gets a false finding: exempt it with a reason.

Repos that are forks, archived or listed under `ignore` are skipped.

## Issues

- One issue per repo, labelled `repo-audit`, assigned to you. Each finding has the fix next to it: a `gh api` command for settings, a pointer for the rest.
- A new finding on an open issue adds a comment (that notifies you); an issue whose findings haven't changed is left alone.
- When every check passes the issue is closed with a comment.

## Exceptions

Add the check and the reason to [`policy.json`](policy.json) in a pull request:

```json
{
  "owner": "SebastianGoeb",
  "ignore": { "scratch": "throwaway experiments" },
  "exceptions": {
    "dotfiles": { "coverage-threshold": "shell scripts only", "ci-badge": "no CI" }
  }
}
```

Every `ignore` and exception needs a reason, and the check name has to exist (a test enforces both). An exception for a check that passes anyway is reported in the run log, so it can be removed.

## Set it up

1. Create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) with access to **all** your repositories and these permissions: **Administration: read**, **Contents: read**, **Metadata: read**, **Issues: read and write**. The default `GITHUB_TOKEN` can't read other repos.
2. Save it as the secret `REPO_AUDIT_TOKEN` in this repo.
3. The [workflow](../.github/workflows/repo-audit.yml) runs every Monday. To try it first, run it from the Actions tab with **dry-run** ticked: it reports in the run summary and changes nothing.

A check the token can't read (for example branch rules on a private repo of a free account) fails the run instead of passing silently, so the run goes red and GitHub emails you. Exempt the check with a reason if it can't be met.

## Run it yourself

```sh
GITHUB_TOKEN=<token> npm run audit -- --dry-run            # all repos, report only
GITHUB_TOKEN=<token> npm run audit -- --repo chinese-chart # one repo, real issue
```

In a cloud session set `NODE_USE_ENV_PROXY=1` so Node uses the proxy. Tests: `npm test` (100% line and branch coverage is enforced).

## Adding a check

Add an entry to `CHECKS` in [`src/checks.mjs`](src/checks.mjs): an `id`, a `title`, and a `run(snapshot)` that returns `pass`, `fail` (with what is wrong and the fix) or `error`. Add a row to the table above and cases to `test/checks.test.mjs`; the tests fail until both exist.
