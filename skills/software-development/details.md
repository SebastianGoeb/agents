# Practical details

## Issues

One issue for each separate piece of work, written so that someone can start on it without asking me: the need, what happens now, the suggested fix, your recommendation if it differs, and pitfalls.

## Docs

- Write plain Markdown in `docs/`, so that it reads on GitHub. Add a docs site only when that isn't enough. Developer docs go in `docs/development/`.
- Take reference text from the source where the platform can, such as doc comments or generated type docs. Write the guides by hand. For a library, the reference includes types and errors.
- CI fails on dead links, on screenshots missing for a device, and on screenshots no page shows.
- The check that compares promises and tests works in both directions: it also fails if the test of a promise has no promise in the docs. Giving both the same name makes this easy.

## Test data

Write multi-line test data (TSV, JSON, ...) as a multi-line literal, not as strings joined with `\n`, so that it reads as data.

## Pull requests

- The title is one line in the style of a commit message, because it becomes one.
- Keep the description current when the change changes.
- Right after opening the pull request, subscribe to it (`subscribe_pr_activity`, or whatever the harness offers), so that you notice failing CI and comments.
- Do what a review comment asks everywhere the point applies, not only on the commented line. Then reply on the thread.
