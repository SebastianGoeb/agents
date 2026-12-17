---
name: updating-skills
description: "Use when a session finds that a guideline is missing, wrong or unclear, when asked to change a skill or AGENTS.md, and after editing anything in the agents repo (skills/ or AGENTS.md)."
---

# Updating skills

The guidelines live in the `SebastianGoeb/agents` repo, and every session reads them. A change there affects all future work, so **it is always proposed in a pull request for the user to review, never pushed to `main`.** You may push the branch and open the PR yourself; the user merges.

## When to change a skill

- You hit a rule that is missing, wrong, contradicted by the user, or unclear, and fixing it would change how future sessions work.
- The user states a preference that should hold beyond this task.
- You changed a skill for any reason (even a small edit): it still goes to a PR.

Put the lesson in the matching skill, not in `AGENTS.md`, and update that skill's `description` if its scope changed. A new topic gets its own `skills/<topic>/SKILL.md`. Keep `AGENTS.md` short. Write rules, not stories: skill text says how to work now, with no record of the session that taught it and no comparison with the previous wording. What changed and why goes in the PR description (see the `documentation` skill).

## Writing a skill

Decide which kind it is. The test: could an agent follow every rule literally and still miss the point?

- **Guideline** (documentation, testing, workflow): judgement calls. Structure it as a tree, top to bottom:
  1. One goal, a sentence or two: what the skill is ultimately for.
  2. A few sub-goals that follow from the goal, each a sentence.
  3. Under each sub-goal, its rules and details, and a one-line check you can actually run ("would a test fail if this page stopped being true?", not "is it good?").

  Every rule sits under the goal it serves, so an agent facing a case the rules don't cover can reason up the tree. The `documentation` skill is the model. When you edit a guideline skill that isn't in this shape, restructure it. The overall definition of done lives in `workflow`; a guideline's checks cover its own topic and aren't repeated there.
- **Procedure** (deploy, release): a fixed sequence where skipping a step breaks things. Numbered steps, no goal section. If the result is observable, make "check that X shows Y" the last step.

The `description` says when to use the skill. Name a guideline after its topic (`documentation`) and a procedure after its task (`release`); don't add `-guidelines` or similar suffixes.

## How

1. The checkout is `/home/user/agents`; the skill files your harness reads are symlinks into it. If it isn't there, attach the repo with push access (`add_repo`) and clone it.
2. Branch from `main`: `git switch -c claude/<topic>`. Never commit to `main`.
3. Edit the skill. One topic per PR, small enough to review at a glance. If you added a skill directory, also add it to the list in `README.md` (Layout).
4. Commit, push the branch, open the PR against `main` with `gh api` (see the `cloud-environment` skill).
5. PR description: what changed, and the lesson behind it in a sentence or two. No links to private resources, such as agent session URLs.
6. Give the user the PR link, then carry on with the task. A change isn't live for other sessions until it is merged. A new skill directory also needs `./install <harness>` re-run on each machine to be linked.

Don't wait for the PR before continuing the original task. If you need the new rule right now, follow it locally and say that you are.
