# Agent Guidelines

[![CI](https://github.com/SebastianGoeb/agents/actions/workflows/ci.yml/badge.svg)](https://github.com/SebastianGoeb/agents/actions/workflows/ci.yml)

> One set of instructions for every AI coding agent. Write it once, use it in every harness, on every machine.

A portable set of guidelines (`AGENTS.md` plus one skill per topic in `skills/`) and an `install` script that links it into the agent harnesses you use, locally or in a cloud environment. There are no copies to keep in sync: every harness reads the same files.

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

Every install also links `AGENTS.md` and `skills/` into `~/.agents/`, a stable path the guidelines refer to from any harness.

`install` is safe to rerun and to run unattended, for example from a cloud environment's setup script (see [Claude](#claude)): it never prompts, creates missing directories, and removes links into this repo that are dead or no longer wanted. If something else is already at a destination it skips it, lists it, and exits non-zero; `./install --force <harness>` replaces it without backup. `~/.agents` is shared with other tools, so only this repo's items are linked into it.

Update with `git pull`.

## Harness setup

Each harness needs `./install <harness>` run once per machine. Locally that is the [Install](#install) above. For a cloud environment, run it from the environment's setup script instead.

### Claude

**Claude Code locally:** follow [Install](#install) with `./install claude`. It links `~/.claude/CLAUDE.md` and `~/.claude/skills/*`.

**Claude Code on the web:** add your fork to the environment, then run `install` from its setup script. A fork rather than this repo, so that edits you save land in a repo you can push.

1. Fork this repo on GitHub.
2. Open the cloud environment menu in a session's title bar, then **Edit**. Under **Repositories**, add your fork. (The Default environment has no repository list; use or create another environment.)
3. In the same dialog, set the **Setup script** to:

   ```sh
   /home/user/agents/install claude
   ```

4. Start a new session in that environment. Check with `ls -l ~/.claude/CLAUDE.md ~/.claude/skills`: the links should point into the checkout.

Without the repository list, clone from the setup script instead. This works for any public fork and needs no integration, but the checkout is not a repository the session can push to unless you attach it:

```sh
[ -d /home/user/agents ] || git clone https://github.com/<you>/agents /home/user/agents
/home/user/agents/install claude
```

Both are safe to rerun, so a session can run the script again.

## How it works

Each harness looks for instructions under its own file name in its own directory. `install` links that file to this repo's `AGENTS.md`, so all harnesses see identical, current content. Edits made by any tool, such as a saved instruction, land in this repo, show up in `git status`, and are shared by every harness.

## Layout

- `AGENTS.md`: the entry point; short, always-loaded principles.
- `skills/`: one directory per topic (workflow, testing, code-style, documentation, updating-skills, cloud-environment, repo-audit), each a `SKILL.md` whose `description` says when to use it. Harnesses with skills (Claude) load a topic only when it applies, so the always-loaded part stays small. Other harnesses read the same files via `~/.agents/skills/`.
- `audit/`: a weekly audit that checks all your repos' settings and CI against one baseline and opens an issue per repo that falls short. See [its handbook](audit/README.md); the `repo-audit` skill is how an agent closes those issues.
- `install`: the linker.

## Adding a harness

Add an `install_<name>` function to `install` and its name to the `all` list.
