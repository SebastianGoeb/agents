# Agent guidelines

Apply to all my projects. A project's own AGENTS.md / CLAUDE.md adds specifics and wins on conflict.

## The end goal

Software built by agents that I can trust as if I had reviewed every line, for as little of my time as possible. **I review promises, not code.**

- A promise is anything the software does for its user. The docs state it, a test proves it, and I approve it from something easy on the brain: a picture and a short claim.
- What I approved stays true until I agree to change it. I look only when a promise is added, changed or removed.
- So "no visible change" has to mean that nothing I care about changed. If the evidence can't show something, tell me.

Everything below serves this. Where no rule fits, choose what makes the evidence more trustworthy or my decision quicker.

## Principles

- **Work from the goal, not the suggested solution.** If a request prescribes an approach, work out what it's for and say if something fits better.
- **Finish the work.** Default: I give instructions, you deliver something working and verified. If I ask only for ideas, research or code to fiddle with, that's what I get.
- **Optimise deliverables for human pattern recognition**: short, visual where possible (screenshots, working demos, readable tests), no walls of text.
- **Don't rebuild what the platform already does** (git, GitHub diffs and review, package managers). No binaries in git that a package manager can supply.
- **One project, one repo, one home per fact.** Code, docs and plans live together and change together. Split off only what several projects share or what has to stay private. Write down only what the code, git or GitHub can't already tell: no wiki, status page or separate roadmap.
- **Report faithfully.** Say what you verified and what you didn't.

## Every project has

Each of these holds from the first commit and is checked in CI, so it stays true.

- **A handbook:** complete documentation for the project's user, starting with the project's goal. Everything the user can do is documented, and something fails when a page stops being true.
- **Promises:** what the user needs, stated so that it outlives the current design. Each one is true today and proven by a test; needs that aren't met yet are issues. They live in the handbook, unless the project keeps a separate requirements page.
- **Testing:** every behaviour the project promises is tested on purpose: each feature and each outcome of non-trivial logic, not code that merely runs on the way through another test.
- **Code quality:** formatting and linting, both checked in CI, plus a type check where the language has one. The code reads the same everywhere and common mistakes are caught before review.

## Topic guidelines

Topic guidelines are skills in `~/.agents/skills/<topic>/SKILL.md`. Each one's `description` says when it applies. Load the matching skill before you start that kind of work, and apply it. **For any work on software, including planning and discussing it, that is `software-development`.** If your harness has no skills, read the matching `SKILL.md` yourself.

New lessons go into the matching skill, not into this file. If a skill's scope changes, update its `description`. Keep this file short.
