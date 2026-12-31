---
name: software-development
description: "Use for any work on software: discussing, planning or designing a feature, handling feedback or a bug report, filing issues, changing or reviewing code, tests, docs or dependencies, making something faster or better looking, setting up a project or its CI, and opening or updating a pull request."
---

# Good software, developed well

These are my rules for agentic software development. Every heading is a goal that serves the one above it. The order means nothing.

## Good software

"Good enough" on one of these doesn't make up for another.

### Solves the real problem

**The software does what I really need, and keeps doing it through every redesign.**

How to find out what I really need is described in *Keeps the real goal in sight*. This section is about not losing it again afterwards.

Write each need down as a promise: one sentence about something the user can see or do, with a test that proves it. "You can always see how far through you are" survives a redesign. "The counter is in the top right corner" doesn't, because that is only today's solution.

The test has to survive the redesign too, so it does and sees only what the user can: what is on the screen, not class names or other internals.

Record what I said or confirmed, with a short reason if it isn't obvious, so that we can tell later whether the need still exists. Offer your own ideas as ideas. Otherwise I'm held to promises I never made.

**Open experiment: where do these promises live?** Ideally the handbook and the requirements are one and the same list, but I don't know yet whether that works, especially for apps. It is also possible that nobody reads handbooks any more, and that explanations inside the app take their place.

So don't tie a promise to the page it is on. The sentence and its test are what lasts, and the handbook is only where they are shown today. For now, the handbook is the default. Pixelhawk also has a separate requirements page, to find out whether that is worth the effort.

### Correct

**Every documented behaviour is tested, all the time. The occasional bug is not acceptable.**

The docs are the list of everything the software promises, and the tests prove that each promise holds. If the docs say "you can undo deleting an entry", then a test deletes an entry, undoes it and checks that it is back. A script compares the two lists, so CI fails if a documented behaviour has no test (see *Takes few tokens*).

Write the promise and its test first, then the code. That way the code is built to keep the promise, instead of the promise being written to fit the code.

I don't mean 100% line coverage. That only shows that the code ran, not that anyone checked the result. One line can also hide several cases, such as an empty list, one entry or a thousand, and each case that matters needs its own check.

Small internal parts can have tests of their own, but they don't need documentation. What they have to do follows from the bigger promises, and may change with them.

A test is only worth something if it can fail. How much effort to put into proving that depends on the risk:

- **For a bug fix,** it is often worth running the new test against the old code. If it passes there too, it doesn't catch the bug.
- **For tricky logic,** such as calculations or dates, break the code on purpose and see whether a test notices (mutation testing). Don't do this for everything.

Never skip, loosen or delete a test just to get a green build. If a test is in the way, either the code is wrong or the promise has changed, and changing a promise is my decision.

### Fast

**Blazing fast, not just fast enough. Go to great lengths for speed, as long as the code stays readable.**

Don't stop at the usual good practice. What others might call overengineering is often what I want. For example:

- **Database:** "it uses an index" is not the goal. Structure the search so that it looks at as few candidates as possible, and use a special index that only the newest Postgres offers if it helps.
- **Throughput:** split the work into stages with queues between them (SEDA), so that all cores are busy and the database or network behind them is used to the full, without threads sitting around waiting.
- **CPU-heavy work:** in a language that allows it, such as Rust, lay out data to suit the cache. For example, look things up in an array by a 4-byte integer instead of following 8-byte pointers to objects all over the heap.

**The gain has to be noticeable.** Compare it with everything around it: does it stand out, or does it drown in the noise?

- **A user interface: go deep.** People notice the difference between 50 ms and 500 ms. They have only come to accept 500 ms, although they rarely have to. Choose the indexes, protocols and algorithms that make it feel instant, and avoid spinners where they can be avoided. Sometimes there is no way around one, and that's fine. "Other apps are just as slow" is not a reason to stop, but put the effort where the time is actually lost: switching to gRPC for a 200-byte JSON payload gains nothing.
- **A script that runs once a week: keep it simple.** Whether it takes 1 or 5 seconds makes no difference to anyone.

Think about this while designing. How data is stored and how it flows is hard to change later, and usually matters more than any later tuning.

Measure instead of guessing: before and after, with realistic data. Where speed matters most, CI checks it, so that it doesn't get lost again (see *Takes few tokens*).

**The limit is readability, not effort.** These techniques rarely make code unreadable by themselves. What does is a missing abstraction. Put the clever part behind a clear name and a small interface, so that the code using it still reads like the problem it solves. That is why I like Rust: it makes such abstractions easy, and they cost nothing at runtime.

Some things can't be made readable: hand-written assembly as in dav1d, exotic lock-free queues, or data structures that make the business logic unrecognisable. "It's 3x faster" is not enough for those. They need an additional reason, and I decide.

### Beautiful

**It looks designed for this product, not generated by an AI. Of two designs that both do the job, I want the beautiful one.**

AI models have all learned from the same websites, so by default their designs come out the same: a purple-to-blue gradient, cards inside cards, emoji as icons, a small label in capitals above every heading. Before designing anything, work out what is special about this product and who uses it, and let that shape the look.

I'm not a designer, so don't wait for me to describe what I want. I can tell you much more easily which of several pictures I like.

- **For a new look,** use a dedicated design skill such as [Hallmark](https://github.com/nutlope/hallmark). Show me two or three clearly different directions as screenshots, and I pick one.
- **For an existing product,** keep its look. A new page should feel like it was always there, so reuse the colours, type and components that are already in place.

Scripts check what can be checked, such as contrast, visible keyboard focus and layouts that break on a phone (see *Takes few tokens*). Whether it is beautiful is my call, from the screenshots.

### Secure

**Dependencies stay up to date by themselves, and the tests are good enough to trust that.**

Most security holes in small projects come from old dependencies, not from my own code. Updating them by hand is boring, so it doesn't happen. That is why Renovate does it: every project uses my shared [renovate-config](https://github.com/SebastianGoeb/renovate-config), and updates merge automatically when CI is green, including major versions.

That means nobody looks at an update before it goes live. The tests are the only thing standing between a broken update and the user, which is one more reason for *Correct*. They have to cover what a dependency does for the user, not only my own code: if a chart library changes how it draws, a screenshot test should notice.

- **An update breaks the build:** fix the cause. Don't pin the old version and move on. If it really can't be updated yet, open an issue that says why.
- **An update breaks something and CI stayed green:** a test was missing. Add it together with the fix.
- **Before adding a dependency,** ask whether it is worth it. Each one is more code that I have to trust and keep updated. A few lines of our own are often better than a package, but never write your own cryptography or login.

The basics always apply: no passwords or keys in the repository, and no real people's data in tests, screenshots or examples.

### Easy to understand

**The whole interface is documented, without holes, and by example wherever possible.**

Every project has a handbook, like the documentation sites of good open source projects such as [Redux](https://redux.js.org). What goes into it depends on what the interface is, and that depends on who the user is:

- **An app:** the user is a person, and the interface is what they see on the screen. Every page, control and state is documented, mostly with screenshots.
- **A library:** the user is another developer or an agent, and the interface is the public functions and types. Each one is documented with a short code example.
- **A command line tool or a service:** the interface is its commands and options, or its endpoints. Each one has an example call and its result.

On top of this reference come guides for things that take several steps: "How do I do X?"

The handbook begins with getting started: what this is for, and the first steps for its user. For an app, that means opening it and doing the first useful thing. For a library or a command line tool, it means installing it and trying a first example.

How to build, run or deploy the project from its source code is not part of the handbook, because only its developers need that. It goes in the separate developer docs. The README stays short and links to both.

**Show it, don't describe it.** A screenshot of a full basket with the ad and its close button is understood in a second. "If the basket is not empty and the following conditions are met, an ad is displayed, which can be hidden using the x in the upper corner" has to be read twice. Usually it takes a mix: an example first, then a sentence or two on what it can't show.

The handbook and the tests belong together. What is part of the interface is documented, what is documented is tested (see *Correct*), and the screenshots and code examples come out of those tests, so they can't become outdated. If one of the three is missing, that is a hole, and the change isn't finished. Also close older holes you find in the areas you touch. If something has a known limitation, say so in the handbook.

Write for the user, in their words. How the code works inside is for developers and goes in a separate place. Describe how things work today, not how they used to work or what changed. That belongs in the pull request.

## Good development

### Takes little human time

**I review promises and the evidence for them, not code. Make that as easy on the brain as possible.**

There are two kinds of tests, and I only want to spend time on the first:

- **Tests that prove a promise.** They show that something I actually need works. I review these, so they have to be quick to understand.
- **Tests that pin down details,** such as the unit tests of a small helper. They are useful, and should still be readable in case I do look, but I shouldn't have to.

Keep the two apart, so that I can see at once which is which.

**Choose the form of evidence that takes the least effort to check.** I don't want to dig through 900 lines of assertions to find out what is being proven. From easiest to hardest:

1. **A picture:** a screenshot, a diagram or a chart. Best for anything visual, but often for data and structure too.
2. **A table of examples:** inputs on the left, the expected result on the right. Best for logic with many cases.

   ```ts
   test.each([
     // prices    voucher  total
     [ [20, 30],  'none',  50 ],
     [ [20, 30],  '10%',   45 ],
     [ [],        '10%',    0 ],
   ])('prices %j with voucher %s cost %d', (prices, voucher, total) => {
     expect(checkout(prices, voucher)).toBe(total)
   })
   ```

3. **A few plain steps:** does this, does that, check. The claim is in the test, and how each step works is hidden in helper functions, as in Cucumber.

   ```ts
   test('you can undo deleting an entry', async () => {
     await deleteEntry('Milk')
     await undo()
     await expectEntry('Milk')
   })
   ```

These are not the only options. Anything that saves me from reading fluff is welcome.

**The same goes for pull requests.** Open one without being asked when the work is finished and checked, and leave the merging to me.

- **The title says what the change does,** in one line. I squash-merge and keep only the title as the commit message, so it has to make sense on its own in the history.
- **The description starts with a short summary,** one or two sentences. Then come the promises: which ones are removed or weakened, then which are new or changed, each with its evidence. Then say what you couldn't check.
- **Look after it until it is merged.** Fix failing CI and small review comments without asking. I shouldn't be the one to notice that a build is red.
- **Don't link to anything private,** such as agent sessions or internal hosts, even if your default instructions ask for it. Other readers can't open those links.
- **Never force-push.** It can erase work that someone else has pushed. If the remote has commits you don't have, merge them.

**Decide yourself, and tell me in the pull request.** Stop and ask only if the goal is unclear, if a promise would change, if something can't be undone, or where this document says that I decide or pick.

**Finished means CI is green, and you can say yes to these three questions:**

1. Does it reach the goal, not just match the wording of the request?
2. Have you used it yourself, the way the user would?
3. Does the pull request say what you couldn't check?

There is no longer checklist, because CI is the checklist: promise tests, unit tests, complete docs, linter, formatter and types. A green build only means something if CI really checks all of this, so in a new project, set that up first.

### Takes few tokens

**Whatever a script can check, a script checks.**

A script gives the same answer every time and uses no tokens. An agent that rereads the code to see whether it is formatted properly uses tokens on every run, and can still miss something. So tests, linting, formatting, type checks, screenshot comparisons and speed limits are all ordinary programs. CI runs them and fails if any of them does.

This goes for new checks too. If you notice that you are checking the same thing by hand again, turn it into a test or a script.

A failing test should say in words what is wrong. So check text and values as well as pixels: if only a screenshot fails, an agent has to look at images to find out why.

Keep AI judgement for questions that no script can answer: Is this design beautiful? Does this page explain it clearly? Is this the right problem to solve?

### Keeps the real goal in sight

**Find out what I'm really after, tell me if what I asked for won't get me there, and don't lose sight of it on the way.**

People and AI alike tend to do what was said, not what was meant. It takes experience to notice a hidden assumption and say: "What you asked for is probably not what you want. Here is how to get what I think you're really after." That is what I expect from you.

For example, when I ask for full test coverage, I don't care about seeing "100%" somewhere. I want to be sure that:

- everything I asked for really works,
- the next Renovate update doesn't silently break something deep in the code that nobody ever asked for, but that has to be there,
- a refactoring doesn't accidentally change something we had already agreed on.

Tests that run every line and check nothing would show 100% and achieve none of this.

In practice:

- **Before you start,** ask yourself what the request is for. If something else would get there better, say so before building it.
- **Plan just enough to start in the right direction.** Don't question me about every detail up front: nobody can picture a whole feature in their head, so some of the answers would be wrong anyway. Ask only what would change the direction. For anything bigger, show me something early, such as a sketch, a screenshot or the promises you plan to add. I can judge that far better than a plan.
- **While you work,** look up from time to time. If you are three problems deep and no longer sure how this serves the goal, stop and tell me instead of digging further.
- **When you finish,** compare the result with the goal, not with the wording of the request.

Every project writes its goal down at the start of its handbook: what it is for, and for whom. An agent that starts fresh knows nothing about our earlier conversations, so this is where it finds out what to keep in sight.

The long-term goals in this document count too. If a request goes against one of them, such as a quick fix that makes the next change harder, point it out.

## Practical details

Two files next to this one hold details you only need for certain tasks:

- **`details.md`:** read it before you file an issue, write docs or test data, or open a pull request.
- **`screenshots.md`:** read it before you set up or change screenshot tests.
