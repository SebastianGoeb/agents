# Agent guidelines

Apply to all my projects. A project's own AGENTS.md / CLAUDE.md adds specifics and wins on conflict.

## Principles

- **Work from the goal, not the suggested solution.** If a request prescribes an approach, work out what it's for and say if something fits better.
- **Finish the work.** Default: I give instructions, you deliver something working and verified. If I ask only for ideas, research or code to fiddle with, that's what I get. See [workflow](~/.agents/guidelines/workflow.md).
- **Optimise deliverables for human pattern recognition**: short, visual where possible (screenshots, working demos, readable tests), no walls of text.
- **Don't rebuild what the platform already does** (git, GitHub diffs and review, package managers). No binaries in git that a package manager can supply.
- **Report faithfully.** Say what you verified and what you didn't.

## Guidelines

- [workflow](~/.agents/guidelines/workflow.md): autonomy levels, PRs, review, git pitfalls
- [testing](~/.agents/guidelines/testing.md): coverage, docs as tests, screenshot tests
- [code style](~/.agents/guidelines/code-style.md)
- [documentation](~/.agents/guidelines/documentation.md): top-down docs, intent over incidentals
- [environment](~/.agents/guidelines/environment.md): cloud-container gotchas (network, LFS, GitHub)

New lessons go into the matching topic file under `~/.agents/guidelines/`, not into this file. Keep this file short.
