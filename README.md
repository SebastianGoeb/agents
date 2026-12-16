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
~/.agents/install claude         # e.g. a cloud environment's setup script
~/.agents/install kiro           # e.g. a work machine: nothing else gets created
~/.agents/install --all          # every harness below
~/.agents/install --force kiro   # replace whatever is in the way, no backup
```

You must name at least one harness (or `--all`); `install` never guesses.

| Harness | Installed as | Source |
|---|---|---|
| `claude` | `~/.claude/CLAUDE.md`, `~/.claude/skills/*` | `CLAUDE.md` (imports `AGENTS.md`), `skills/*` |
| `kiro` | `~/.kiro/steering/AGENTS.md` | `AGENTS.md` |
| `codex` | `~/.codex/AGENTS.md` | `AGENTS.md` |
| `opencode` | `~/.config/opencode/AGENTS.md` | `AGENTS.md` |
| `gemini` | `~/.gemini/GEMINI.md` | `AGENTS.md` |

Only `claude` and `kiro` have been used; the others follow each tool's documented location and are untested. Gemini CLI and Antigravity both read `~/.gemini/GEMINI.md` and may also write to it, which would write through the link into this repo's `AGENTS.md`.

`install` is idempotent, creates missing directories, skips (and lists) anything already in the way, and removes links into this repo that are dead or no longer wanted from the selected harnesses' directories. If the repo is cloned elsewhere it links `~/.agents` to it. Update with `git -C ~/.agents pull`.

To add a harness, add an `install_<name>` function to `install` and its name to `all`.
