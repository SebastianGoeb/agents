---
name: cloud-environment
description: "Gotchas of the cloud container (Claude Code on the web): network allowlist, Git LFS pointer files and pushing LFS objects, GitHub via gh api only, preinstalled Chromium and Playwright, waiting for CI. Use when running in a cloud or web session and a host is refused, LFS files look like pointers, gh pr fails, or you need a browser, Docker or CI results."
---

# Cloud environment (Claude Code on the web)

- **Network is an allowlist.** If a host is refused, use an allowed equivalent or ask for the host to be allowed; don't probe.
- **Git LFS** is installed, but `/etc/gitconfig` sets skip-smudge, so checkouts contain pointer files: run `git lfs pull`. To push LFS objects, run `git lfs install --local` first (installs the pre-push hook) and allow `lfs.github.com`.
- **GitHub:** REST via `gh api` only (no `gh pr`). CI logs are readable (`actions/jobs/<id>/logs`); artifact downloads go through a blocked host.
- Chromium and Playwright are preinstalled (don't reinstall). The Docker CLI exists but there is no daemon.
- Wait for CI with a background `until` loop, not foreground `sleep`.
