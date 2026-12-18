import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { auditRepo, policyProblems } from '../src/audit.mjs';
import { CHECKS } from '../src/checks.mjs';
import { forbidden, missing, ok } from './fake-api.mjs';

// A repo that fails squash-merge and linear-history (as an error), and passes the rest.
const snapshot = () => ({
  repo: {
    full_name: 'me/app',
    default_branch: 'main',
    allow_squash_merge: false,
    squash_merge_commit_title: 'PR_TITLE',
    squash_merge_commit_message: 'PR_BODY',
    delete_branch_on_merge: true,
  },
  rules: ok([]),
  protection: forbidden,
  files: {
    '.github/workflows/pr.yml': 'on: pull_request\nrun: prettier --check . && vitest --coverageThreshold',
    'README.md': '![CI](https://github.com/me/app/actions/workflows/pr.yml/badge.svg)',
  },
});

const ids = (entries) => entries.map(({ id }) => id);

test('failures become findings, unreadable data becomes errors', () => {
  const { findings, errors, staleExceptions } = auditRepo(snapshot());
  assert.deepEqual(ids(findings), ['squash-merge']);
  assert.deepEqual(ids(errors), ['linear-history']);
  assert.deepEqual(staleExceptions, []);
});

test('an exempted check is neither a finding nor an error', () => {
  const { findings, errors } = auditRepo(snapshot(), { 'squash-merge': 'by design', 'linear-history': 'free plan' });
  assert.deepEqual([...findings, ...errors], []);
});

test('an exception for a check that passes is reported as stale', () => {
  const { staleExceptions } = auditRepo(snapshot(), { 'delete-branch': 'left over' });
  assert.deepEqual(staleExceptions, ['delete-branch']);
});

test('findings carry the check title, what is wrong and the fix', () => {
  const [finding] = auditRepo({ ...snapshot(), protection: missing }).findings;
  assert.deepEqual(finding, {
    id: 'squash-merge',
    title: 'Squash merging is enabled',
    detail: 'Squash merging is off.',
    fix: 'gh api -X PATCH repos/me/app -F allow_squash_merge=true',
  });
});

// [scenario, policy, expected problems]
const policies = [
  ['valid', { owner: 'me', ignore: { old: 'archived soon' }, exceptions: { app: { 'ci-badge': 'private' } } }, []],
  ['only an owner', { owner: 'me' }, []],
  ['no owner', {}, ['`owner` is missing.']],
  ['ignore without reason', { owner: 'me', ignore: { old: '' } }, ['ignore.old needs a reason.']],
  ['exception without reason', { owner: 'me', exceptions: { app: { 'ci-badge': '' } } }, ['exceptions.app.ci-badge needs a reason.']],
  [
    'unknown check',
    { owner: 'me', exceptions: { app: { nope: 'why' } } },
    [`exceptions.app.nope is not a check (known: ${CHECKS.map(({ id }) => id).join(', ')}).`],
  ],
];
for (const [scenario, policy, expected] of policies) {
  test(`policy: ${scenario}`, () => assert.deepEqual(policyProblems(policy), expected));
}

test('the committed policy.json is valid', async () => {
  const policy = JSON.parse(await readFile(new URL('../policy.json', import.meta.url), 'utf8'));
  assert.deepEqual(policyProblems(policy), []);
});

test('the handbook describes every check', async () => {
  const handbook = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  assert.deepEqual(
    CHECKS.filter(({ id }) => !handbook.includes(`\`${id}\``)).map(({ id }) => id),
    [],
  );
});
