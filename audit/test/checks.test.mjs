import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHECKS, isInterestingFile } from '../src/checks.mjs';
import { forbidden, missing, ok } from './fake-api.mjs';

const compliant = () => ({
  repo: {
    full_name: 'me/app',
    default_branch: 'main',
    allow_squash_merge: true,
    squash_merge_commit_title: 'PR_TITLE',
    squash_merge_commit_message: 'PR_BODY',
    delete_branch_on_merge: true,
  },
  rules: ok([{ type: 'required_linear_history' }]),
  protection: missing,
  files: {
    '.github/workflows/pr.yml': 'on:\n  pull_request:\nsteps:\n  - run: npm run format:check',
    'package.json': '{"scripts": {"test": "vitest --coverage.thresholds.lines=100 && jest --coverageThreshold"}}',
    'README.md': '[![CI](https://github.com/me/app/actions/workflows/pr.yml/badge.svg)](https://github.com/me/app/actions)',
  },
});

const statusOf = (id, snapshot) => CHECKS.find((check) => check.id === id).run(snapshot).status;

const withFiles = (files) => ({ ...compliant(), files });
const withRepo = (changes) => ({ ...compliant(), repo: { ...compliant().repo, ...changes } });

// [check, scenario, snapshot, expected status]
const cases = [
  ['squash-merge', 'on', compliant(), 'pass'],
  ['squash-merge', 'off', withRepo({ allow_squash_merge: false }), 'fail'],

  ['squash-message', 'PR title and body', compliant(), 'pass'],
  ['squash-message', 'blank message', withRepo({ squash_merge_commit_message: 'BLANK' }), 'fail'],
  ['squash-message', 'commit-based title', withRepo({ squash_merge_commit_title: 'COMMIT_OR_PR_TITLE' }), 'fail'],

  ['delete-branch', 'on', compliant(), 'pass'],
  ['delete-branch', 'off', withRepo({ delete_branch_on_merge: false }), 'fail'],

  ['linear-history', 'ruleset', compliant(), 'pass'],
  ['linear-history', 'classic protection', { ...compliant(), rules: ok([]), protection: ok({ required_linear_history: { enabled: true } }) }, 'pass'],
  ['linear-history', 'ruleset, protection unreadable', { ...compliant(), protection: forbidden }, 'pass'],
  ['linear-history', 'nothing configured', { ...compliant(), rules: ok([{ type: 'deletion' }]), protection: missing }, 'fail'],
  ['linear-history', 'protection without it', { ...compliant(), rules: ok([]), protection: ok({}) }, 'fail'],
  ['linear-history', 'protection with it off', { ...compliant(), rules: ok([]), protection: ok({ required_linear_history: { enabled: false } }) }, 'fail'],
  ['linear-history', 'protection unreadable', { ...compliant(), rules: ok([]), protection: forbidden }, 'error'],
  ['linear-history', 'rules unreadable', { ...compliant(), rules: forbidden, protection: missing }, 'error'],

  ['pr-workflow', 'pull_request trigger', compliant(), 'pass'],
  ['pr-workflow', 'pull_request_target trigger', withFiles({ '.github/workflows/a.yml': 'on: [pull_request_target]' }), 'pass'],
  ['pr-workflow', 'push only', withFiles({ '.github/workflows/a.yml': 'on: push' }), 'fail'],
  ['pr-workflow', 'trigger outside a workflow', withFiles({ 'package.json': 'pull_request' }), 'fail'],

  ['format-check', 'check step in the workflow', compliant(), 'pass'],
  ['format-check', 'prettier --check', withFiles({ '.github/workflows/a.yml': 'run: npx prettier --check .' }), 'pass'],
  ['format-check', 'format:check script', withFiles({ 'package.json': '{"scripts": {"format:check": "prettier --check ."}}' }), 'pass'],
  ['format-check', 'cargo fmt', withFiles({ 'Makefile': 'lint:\n\tcargo fmt --all -- --check' }), 'pass'],
  ['format-check', 'ruff', withFiles({ 'pyproject.toml': 'run = "ruff format --check ."' }), 'pass'],
  ['format-check', 'formatter only writes', withFiles({ 'package.json': '{"scripts": {"format": "prettier --write ."}}' }), 'fail'],
  ['format-check', 'mentioned only in the README', withFiles({ 'README.md': 'run prettier --check' }), 'fail'],

  ['coverage-threshold', 'jest coverageThreshold', compliant(), 'pass'],
  ['coverage-threshold', 'vitest thresholds', withFiles({ 'vitest.config.ts': 'test: { coverage: { provider: "v8", thresholds: { lines: 100 } } }' }), 'pass'],
  ['coverage-threshold', 'pytest-cov', withFiles({ '.github/workflows/a.yml': 'run: pytest --cov --cov-fail-under=100' }), 'pass'],
  ['coverage-threshold', 'node test runner', withFiles({ 'package.json': '{"scripts": {"test": "node --test --test-coverage-lines=100"}}' }), 'pass'],
  ['coverage-threshold', 'codecov upload', withFiles({ '.github/workflows/a.yml': 'uses: codecov/codecov-action@v4' }), 'pass'],
  ['coverage-threshold', 'tests without a threshold', withFiles({ 'package.json': '{"scripts": {"test": "vitest"}}' }), 'fail'],
  ['coverage-threshold', 'coverage collected, no threshold', withFiles({ 'vitest.config.ts': 'test: { coverage: { provider: "v8" } }' }), 'fail'],

  ['ci-badge', 'Actions badge', compliant(), 'pass'],
  ['ci-badge', 'shields.io badge', withFiles({ 'README.md': '![CI](https://img.shields.io/github/actions/workflow/status/me/app/pr.yml)' }), 'pass'],
  ['ci-badge', 'README.rst', withFiles({ 'README.rst': '.. image:: https://github.com/me/app/workflows/CI/badge.svg' }), 'pass'],
  ['ci-badge', 'no badge', withFiles({ 'README.md': '# App' }), 'fail'],
  ['ci-badge', 'no README', withFiles({}), 'fail'],
];

for (const [id, scenario, snapshot, expected] of cases) {
  test(`${id}: ${scenario} → ${expected}`, () => assert.equal(statusOf(id, snapshot), expected));
}

test('every check has a case that passes and one that does not', () => {
  for (const { id } of CHECKS) {
    const statuses = cases.filter(([caseId]) => caseId === id).map(([, , , status]) => status);
    assert.ok(statuses.includes('pass') && statuses.some((status) => status !== 'pass'), id);
  }
});

test('a failing check says what is wrong and how to fix it', () => {
  for (const { id } of CHECKS) {
    const failing = cases.find(([caseId, , , status]) => caseId === id && status === 'fail');
    const { detail, fix } = CHECKS.find((check) => check.id === id).run(failing[2]);
    assert.ok(detail && fix, id);
  }
});

test('the fix for a settings check names the repo', () => {
  const { fix } = CHECKS.find(({ id }) => id === 'squash-merge').run(withRepo({ allow_squash_merge: false }));
  assert.equal(fix, 'gh api -X PATCH repos/me/app -F allow_squash_merge=true');
});

test('only CI, project config and the README are worth reading', () => {
  const read = ['.github/workflows/pr.yml', 'package.json', 'vite.config.ts', 'pyproject.toml', 'README.md', 'readme.rst', 'README'];
  const skip = ['src/index.ts', 'package-lock.json', 'docs/README.md', '.github/CODEOWNERS'];
  assert.deepEqual(read.filter(isInterestingFile), read);
  assert.deepEqual(skip.filter(isInterestingFile), []);
});
