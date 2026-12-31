# Screenshot tests

The same code has to give the same pixels on every machine.

- Commit baselines in Git LFS, one set per device (`desktop` / `tablet` / `mobile`), in the same pull request as the change they show. Image diffs work on github.com; the iOS app shows only LFS pointers.
- Self-host fonts from npm: system fonts differ per machine and cause pixel diffs of about 1%.
- Block third-party requests, disable service workers and animations, and pin the browser version.
- Run in CI in the pinned container, such as `mcr.microsoft.com/playwright:v<version>-noble`. Baselines rendered elsewhere count only once CI passes against them.
