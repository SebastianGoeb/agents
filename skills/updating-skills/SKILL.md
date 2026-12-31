---
name: updating-skills
description: "Use when a session finds that a guideline is missing, wrong or unclear, when asked to change a skill or AGENTS.md, and after editing anything in the agents repo (skills/ or AGENTS.md)."
---

# Updating skills

**Goal:** an agent that reads a skill understands the end goal it serves and pursues that, instead of blindly following instructions. Instructions only describe one way to get there. Followed literally, they get stuck on a proposed solution, or fail in a case nobody foresaw. Knowing the goal, the agent can pick a better way, or notice that the suggested one doesn't fit.

Everything below follows from that: how a skill is written, how it stays true, and how a change reaches the user.

## Skills are written goal first

A skill states what it is ultimately for, then the more specific aims that follow from it, then the details of each. Guideline skills (such as `software-development`) are judgement calls and take this shape. The test: could an agent follow every rule literally and still miss the point? Then it needs a goal.

1. One goal, a sentence or two: what the skill is ultimately for.
2. A few sub-goals that follow from the goal, each a sentence.
3. Under each sub-goal, first the gist in bold, then the details: the reason, an example, and where the rule stops.

Like a function that calls well-named steps, this can be read at two levels. The headings and bold lines alone give the user the whole argument. The details keep an agent from misreading it.

Every rule sits under the goal it serves. An agent facing a case the rules don't cover reasons up the tree to the goal. The `software-development` skill is the model. When you edit a guideline skill that isn't in this shape, restructure it.

Procedure skills (deploy, release) are a fixed sequence where skipping a step breaks things. They are numbered steps with no goal section. If the result is observable, make "check that X shows Y" the last step.

The `description` says when to use the skill. Name a guideline after its topic (`software-development`) and a procedure after its task (`release`); don't add `-guidelines` or similar suffixes.

_Check: pick a case the skill doesn't mention. Does its goal tell an agent what to do?_

## Lessons reach the skills

A rule that only lives in one conversation is lost. Change a skill when:

- You hit a rule that is missing, wrong, contradicted by the user, or unclear, and fixing it would change how future sessions work.
- The user states a preference that should hold beyond this task.
- You changed a skill for any reason, even a small edit.

_Check: did the user correct or confirm something that should outlast this task? Then a PR exists for it._

## Skills stay clear and current

The user has to be able to follow every claim easily, and an agent must not misread what the user wants. Both need plain sentences more than few words.

- A little repetition for clarity or emphasis is fine, and so are examples. Walls of text are not. Don't squeeze a rule into one line if that costs its reason: a rule without a reason gets misapplied.
- Add a rule only if it is the user's own choice, a fact an agent can't guess, or a mistake agents really made. Leave out what a capable agent does anyway.
- Put the lesson in the matching skill, not in `AGENTS.md`, and update that skill's `description` if its scope changed. A new topic gets its own `skills/<topic>/SKILL.md`. Keep `AGENTS.md` short.
- Write rules, not stories: skill text says how to work now, with no record of the session that taught it and no comparison with the previous wording. What changed and why goes in the PR description.
- Replace outdated text in place; don't append beside it. Each rule has one home, and other sections refer to it by name.

_Check: can you follow the whole argument from the headings and bold lines alone, and do the details say why each rule exists?_

## Changes are reviewed

Every session reads the skills, so a change reaches all future work, and the user decides what every session is told. **A change is always proposed in a pull request, never pushed to `main`.** You may push the branch and open the PR yourself; the user merges.

1. The checkout is `/home/user/agents`; the skill files your harness reads are symlinks into it. If it isn't there, attach the repo with push access (`add_repo`) and clone it.
2. Branch from `main`: `git switch -c claude/<topic>`. Never commit to `main`.
3. Edit the skill. One topic per PR, small enough to review at a glance. If you added a skill directory, also add it to the list in `README.md` (Layout).
4. Commit, push the branch, open the PR against `main` with `gh api` (see the `cloud-environment` skill).
5. Write the PR description as the `software-development` skill says. State the lesson behind the change in a sentence or two. No links to private resources, such as agent session URLs.
6. Give the user the PR link, then carry on with the task. A change isn't live for other sessions until it is merged, and a new skill directory also needs `./install <harness>` re-run on each machine to be linked. If you need the new rule right now, follow it locally and say that you are.

_Check: is the change on a PR branch, with `main` untouched?_
