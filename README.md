# Agent Guidelines

> One set of instructions for every AI coding agent. Write it once, use it in every harness, on every machine.

A portable set of guidelines (`AGENTS.md` plus topic files in `guidelines/`) and an `install` script that links it into the agent harnesses you use, locally or in a cloud environment. There are no copies to keep in sync: every harness reads the same files.

## Install

```sh
git clone https://github.com/SebastianGoeb/agents ~/<projects>/agents
cd ~/<projects>/agents
./install claude kiro      # the harnesses you use
```

Name the harnesses you want, or pass `--all`. Nothing is created for a harness you don't name.

| Harness | Reads |
|---|---|
| `claude` | `~/.claude/CLAUDE.md`, `~/.claude/skills/*` |
| `kiro` | `~/.kiro/steering/AGENTS.md` |
| `codex` | `~/.codex/AGENTS.md` |
| `opencode` | `~/.config/opencode/AGENTS.md` |
| `gemini` | `~/.gemini/GEMINI.md` (Gemini CLI and Antigravity) |

Every install also links `AGENTS.md` and `guidelines/` into `~/.agents/`, a stable path the guidelines refer to from any harness.

`install` is safe to rerun and to run unattended, for example from a cloud environment's setup script: it never prompts, creates missing directories, and removes links into this repo that are dead or no longer wanted. If something else is already at a destination it skips it, lists it, and exits non-zero; `./install --force <harness>` replaces it without backup. `~/.agents` is shared with other tools, so only this repo's items are linked into it.

Update with `git pull`.

## How it works

Each harness looks for instructions under its own file name in its own directory. `install` links that file to this repo's `AGENTS.md`, so all harnesses see identical, current content. Edits made by any tool, such as a saved instruction, land in this repo, show up in `git status`, and are shared by every harness.

## Layout

- `AGENTS.md`: the entry point; short principles plus links to the topic files.
- `guidelines/`: one file per topic (workflow, testing, code style, environment, documentation).
- `skills/`: one directory per skill; linked into harnesses that support skills.
- `install`: the linker.

## Adding a harness

Add an `install_<name>` function to `install` and its name to the `all` list.
