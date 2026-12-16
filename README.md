# ai

Shared instructions and tooling for AI coding agents, across projects, machines and cloud sessions.

- `AGENTS.md`: entry point (agent-agnostic). It refers to `~/.agents/guidelines/…`, a stable path that `install` creates.
- `CLAUDE.md`: imports `AGENTS.md`, for Claude Code sessions inside this repo. `install` doesn't use it.
- `guidelines/`: topic files that `AGENTS.md` links to.
- `skills/`: one directory per skill (none yet).
- `install`: links only the entry points into the harnesses you choose (see below).

## Setup

```sh
git clone --depth 1 https://github.com/SebastianGoeb/ai ~/ai   # anywhere you keep clones
~/ai/install claude              # e.g. a cloud environment's setup script
~/ai/install kiro                # e.g. a work machine: nothing else gets created
~/ai/install --all               # every harness below
~/ai/install --force kiro        # replace whatever is in the way, no backup
```

You must name at least one harness (or `--all`); `install` never guesses.

| Harness | Installed as | Source |
|---|---|---|
| (always) | `~/.agents/AGENTS.md`, `~/.agents/guidelines` | `AGENTS.md`, `guidelines/` |
| `claude` | `~/.claude/CLAUDE.md`, `~/.claude/skills/*` | `AGENTS.md`, `skills/*` |
| `kiro` | `~/.kiro/steering/AGENTS.md` | `AGENTS.md` |
| `codex` | `~/.codex/AGENTS.md` | `AGENTS.md` |
| `opencode` | `~/.config/opencode/AGENTS.md` | `AGENTS.md` |
| `gemini` | `~/.gemini/GEMINI.md` | `AGENTS.md` |

Only `claude` and `kiro` have been used; the others follow each tool's documented location and are untested. Entry points are links to the real files, so an edit made by any tool (e.g. a saved instruction appended to `CLAUDE.md` or `GEMINI.md`) lands in this repo's `AGENTS.md`, shows up in `git status`, and is shared by every harness. That is intended.

`install` is idempotent, creates missing directories, skips (and lists) anything already in the way, and removes links into this repo that are dead or no longer wanted from the selected harnesses' directories. `~/.agents` is shared with other tools (e.g. skills installed via npx), so only the two items above are linked into it, never the directory itself. Update with `git -C ~/ai pull`.

To add a harness, add an `install_<name>` function to `install` and its name to `all`.
