// Every check inspects one repo's snapshot (see snapshot.mjs) and answers
// pass, fail (a deficiency that goes into the repo's issue) or error (the audit
// couldn't tell, e.g. the token lacks a permission).

const pass = () => ({ status: 'pass' });
const fail = (detail, fix) => ({ status: 'fail', detail, fix });
const error = (detail) => ({ status: 'error', detail });

const patchRepo = (repo, flags) => `gh api -X PATCH repos/${repo.full_name} ${flags}`;

/** The text of every snapshot file whose path matches `pathPattern`. */
const filesMatching = (files, pathPattern) =>
  Object.entries(files)
    .filter(([path]) => pathPattern.test(path))
    .map(([, text]) => text);

const anyFileMatches = (files, pathPattern, contentPattern) =>
  filesMatching(files, pathPattern).some((text) => contentPattern.test(text));

const WORKFLOWS = /^\.github\/workflows\//;
const CI_AND_CONFIG = /^(\.github\/workflows\/|package\.json$|(vite|vitest|jest)\.config\.|pyproject\.toml$|setup\.cfg$|tox\.ini$|\.coveragerc$|Makefile$|justfile$|build\.gradle|pom\.xml$|Cargo\.toml$|\.?codecov\.ya?ml$)/i;

const FORMAT_CHECK = new RegExp(
  [
    'prettier[^\\n]*--check',
    'format:check',
    'fmt[^\\n]*--check',
    'ruff format[^\\n]*--check',
    'black[^\\n]*--check',
    'gofmt -l',
    'spotless(:|C)heck',
    'biome (check|ci)',
    'dprint check',
    'ktlint',
  ].join('|'),
);

const COVERAGE_THRESHOLD = new RegExp(
  [
    'coverageThreshold',
    'coverage\\s*:\\s*\\{[\\s\\S]*?thresholds',
    '--test-coverage-(lines|branches|functions)',
    '--cov-fail-under',
    'fail_under',
    '--fail-under',
    'jacocoTestCoverageVerification',
    'check-coverage',
    'codecov',
    'coveralls',
  ].join('|'),
  'i',
);

const CI_BADGE =
  /github\.com\/[^\s)"']+\/workflows\/[^\s)"']+\/badge\.svg|img\.shields\.io\/github\/actions\/workflow\/status\//;

export const CHECKS = [
  {
    id: 'squash-merge',
    title: 'Squash merging is enabled',
    run: ({ repo }) =>
      repo.allow_squash_merge
        ? pass()
        : fail('Squash merging is off.', patchRepo(repo, '-F allow_squash_merge=true')),
  },
  {
    id: 'squash-message',
    title: 'Squash commits use the PR title and description',
    run: ({ repo }) =>
      repo.squash_merge_commit_title === 'PR_TITLE' && repo.squash_merge_commit_message === 'PR_BODY'
        ? pass()
        : fail(
            `Squash commits use title \`${repo.squash_merge_commit_title}\` and message \`${repo.squash_merge_commit_message}\`.`,
            patchRepo(repo, '-f squash_merge_commit_title=PR_TITLE -f squash_merge_commit_message=PR_BODY'),
          ),
  },
  {
    id: 'delete-branch',
    title: 'Merged branches are deleted automatically',
    run: ({ repo }) =>
      repo.delete_branch_on_merge
        ? pass()
        : fail('Merged branches stay around.', patchRepo(repo, '-F delete_branch_on_merge=true')),
  },
  {
    id: 'linear-history',
    title: 'The default branch requires linear history',
    // Either a ruleset or classic branch protection can enforce it.
    run: ({ repo, rules, protection }) => {
      if (rules.status === 200 && rules.body.some((rule) => rule.type === 'required_linear_history')) {
        return pass();
      }
      if (protection.status === 200 && protection.body.required_linear_history?.enabled) {
        return pass();
      }
      const unreadable = [rules, protection].find(({ status }) => status !== 200 && status !== 404);
      if (unreadable) {
        return error(`Couldn't read the branch rules (HTTP ${unreadable.status}); does the token have Administration: read?`);
      }
      return fail(
        `\`${repo.default_branch}\` accepts merge commits.`,
        `Add a ruleset with "Require linear history" on the default branch: https://github.com/${repo.full_name}/settings/rules/new?target=branch`,
      );
    },
  },
  {
    id: 'pr-workflow',
    title: 'A workflow runs on pull requests',
    run: ({ files }) =>
      anyFileMatches(files, WORKFLOWS, /\bpull_request(_target)?\b/)
        ? pass()
        : fail('No workflow in `.github/workflows` runs on `pull_request`.', 'Add a PR workflow that tests, checks formatting and lints.'),
  },
  {
    id: 'format-check',
    title: 'CI checks code formatting',
    run: ({ files }) =>
      anyFileMatches(files, CI_AND_CONFIG, FORMAT_CHECK)
        ? pass()
        : fail(
            'No formatter check (e.g. `prettier --check`, `ruff format --check`, `cargo fmt --check`) found in CI or project scripts.',
            'Add a formatter check step to the PR workflow (see the `code-style` skill).',
          ),
  },
  {
    id: 'coverage-threshold',
    title: 'CI enforces a code coverage threshold',
    run: ({ files }) =>
      anyFileMatches(files, CI_AND_CONFIG, COVERAGE_THRESHOLD)
        ? pass()
        : fail(
            'No coverage threshold (e.g. vitest `coverage.thresholds`, `--cov-fail-under`) found in CI or project config.',
            'Enforce 100% line and branch coverage in the test run (see the `testing` skill).',
          ),
  },
  {
    id: 'ci-badge',
    title: 'The README shows a CI status badge',
    run: ({ repo, files }) =>
      anyFileMatches(files, /^readme(\.|$)/i, CI_BADGE)
        ? pass()
        : fail(
            'The README has no workflow status badge.',
            `Add \`[![CI](https://github.com/${repo.full_name}/actions/workflows/FILE.yml/badge.svg)](https://github.com/${repo.full_name}/actions/workflows/FILE.yml)\` below the title.`,
          ),
  },
];

/** Paths whose content the checks read. */
export const isInterestingFile = (path) => CI_AND_CONFIG.test(path) || /^readme(\.|$)/i.test(path);
