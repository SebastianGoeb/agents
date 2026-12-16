# ai

Shared instructions and tooling for AI coding agents, across projects, machines and cloud sessions.

- `AGENTS.md`: entry point (agent-agnostic). It refers to `~/.agents/guidelines/…`, so the repo must live at `~/.agents`.
- `CLAUDE.md`: thin wrapper that imports `~/.agents/AGENTS.md`.
- `guidelines/`: topic files that `AGENTS.md` links to.
- `skills/`: one directory per skill (none yet).
- `install`: links only the entry points into the harnesses you choose (see below).

## Setup

```sh
git clone --depth 1 https://github.com/SebastianGoeb/ai ~/.agents
~/.agents/install              # all harnesses
~/.agents/install kiro         # only Kiro, e.g. on a work machine
~/.agents/install --force kiro # replace whatever is in the way, no backup
```

| Harness | Installed as | Source |
|---|---|---|
| `claude` | `~/.claude/CLAUDE.md`, `~/.claude/skills/*` | `CLAUDE.md` (imports `AGENTS.md`), `skills/*` |
| `kiro` | `~/.kiro/steering/AGENTS.md` | `AGENTS.md` |

`install` is idempotent, creates missing directories, skips (and lists) anything already in the way, and removes links into this repo that are dead or no longer wanted. If the repo is cloned elsewhere it links `~/.agents` to it. Update with `git -C ~/.agents pull`.

To add a harness, add an `install_<name>` function to `install` and its name to `all`. Other tools' locations (checked once, not by testing): Codex `~/.codex/AGENTS.md`, OpenCode `~/.config/opencode/AGENTS.md`, Gemini CLI `~/.gemini/GEMINI.md`.
