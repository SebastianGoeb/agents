# ai

Shared instructions and tooling for AI coding agents, across projects, machines and cloud sessions.

- `AGENTS.md`: entry point (agent-agnostic). `CLAUDE.md` just imports it.
- `guidelines/`: topic files that `AGENTS.md` links to.
- `skills/`: one directory per skill (none yet).
- `install`: symlinks the above into each harness's own config directory: `~/.claude` (Claude Code, `CLAUDE_HOME`) and, if it exists, `~/.codex` (Codex, `CODEX_HOME`; assumes Codex reads `~/.codex/AGENTS.md`, unverified). Edit `install` to add another. Idempotent; skips (and warns about) anything already in the way, `./install --force` replaces it without backup; removes dead links that point into this repo.

## Setup

Local or in a cloud environment's setup script:

```sh
git clone --depth 1 https://github.com/SebastianGoeb/ai ~/ai && ~/ai/install
```

Update with `git -C ~/ai pull`; links keep pointing at the working tree, so nothing else is needed.
