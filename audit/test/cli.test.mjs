import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from '../src/cli.mjs';
import { created, fakeApi, forbidden, missing, ok } from './fake-api.mjs';

const policy = { owner: 'me', ignore: { scratch: 'throwaway' }, exceptions: { good: { 'ci-badge': 'no badge by design' } } };

const repoInfo = (name, extra = {}) => ({
  name,
  full_name: `me/${name}`,
  owner: { login: 'me' },
  default_branch: 'main',
  allow_squash_merge: true,
  squash_merge_commit_title: 'PR_TITLE',
  squash_merge_commit_message: 'PR_BODY',
  delete_branch_on_merge: true,
  ...extra,
});

/** Routes that make `name` pass every check (README without a badge when `badge` is false). */
const healthy = (name, { badge = true } = {}) => ({
  [`GET /repos/me/${name}/rules/branches/main`]: ok([{ type: 'required_linear_history' }]),
  [`GET /repos/me/${name}/branches/main/protection`]: missing,
  [`GET /repos/me/${name}/contents`]: ok([{ type: 'file', name: 'README.md' }]),
  [`GET /repos/me/${name}/contents/.github/workflows`]: ok([{ type: 'file', name: 'pr.yml' }]),
  [`GET /repos/me/${name}/contents/README.md`]: ok(badge ? '![CI](https://github.com/me/x/actions/workflows/pr.yml/badge.svg)' : '# App'),
  [`GET /repos/me/${name}/contents/.github/workflows/pr.yml`]: ok('on: pull_request\nrun: prettier --check . && jest --coverageThreshold'),
  [`GET /repos/me/${name}/issues?labels=repo-audit&state=open&per_page=100`]: ok([]),
});

const runCli = async (routes, argv = [], customPolicy = policy) => {
  const lines = [];
  const api = fakeApi(routes);
  const code = await run({ argv, api, policy: customPolicy, log: (line) => lines.push(line) });
  return { code, lines, api };
};

test('audits owned repos, skips forks, archived and ignored ones, and files issues', async () => {
  const repos = [
    repoInfo('good'),
    repoInfo('bad'),
    repoInfo('scratch'),
    repoInfo('forked', { fork: true }),
    repoInfo('old', { archived: true }),
    { ...repoInfo('theirs'), owner: { login: 'someone-else' } },
  ];
  const { code, lines } = await runCli({
    'GET /user/repos?affiliation=owner&per_page=100&page=1': ok(repos),
    ...healthy('good', { badge: false }), // exempt from the badge check
    ...healthy('bad', { badge: false }),
    'POST /repos/me/bad/labels': created,
    'POST /repos/me/bad/issues': created,
  });
  assert.equal(code, 0);
  assert.deepEqual(lines, ['✓ good: all checks pass', '✗ bad: ci-badge, issue created', '2 repos audited.']);
});

test('--repo audits just that repo; --dry-run writes nothing', async () => {
  const { code, lines, api } = await runCli(
    { 'GET /repos/me/bad': ok(repoInfo('bad')), ...healthy('bad', { badge: false }) },
    ['--dry-run', '--repo', 'bad'],
  );
  assert.equal(code, 0);
  assert.deepEqual(lines, ['✗ bad: ci-badge, issue created (dry run)', '1 repos audited.']);
  assert.ok(api.calls.every((call) => call.startsWith('GET ')));
});

test('an exception that no longer applies is pointed out', async () => {
  const { code, lines } = await runCli({ 'GET /repos/me/good': ok(repoInfo('good')), ...healthy('good') }, ['--repo', 'good']);
  assert.equal(code, 0);
  assert.deepEqual(lines, [
    '✓ good: all checks pass',
    '? good: ci-badge passes, so its exception can go from policy.json',
    '1 repos audited.',
  ]);
});

test('an unreadable check fails the run but the issue still gets the real findings', async () => {
  const { code, lines } = await runCli(
    {
      'GET /repos/me/bad': ok(repoInfo('bad', { allow_squash_merge: false })),
      ...healthy('bad'),
      'GET /repos/me/bad/rules/branches/main': forbidden,
      'POST /repos/me/bad/labels': created,
      'POST /repos/me/bad/issues': created,
    },
    ['--repo', 'bad'],
  );
  assert.equal(code, 1);
  assert.deepEqual(lines, [
    '✗ bad: squash-merge, issue created',
    "! bad: couldn't check linear-history: Couldn't read the branch rules (HTTP 403); does the token have Administration: read?",
    '1 repos audited.',
  ]);
});

test('a repo that cannot be audited is reported and the others still run', async () => {
  const { code, lines } = await runCli({
    'GET /user/repos?affiliation=owner&per_page=100&page=1': ok([repoInfo('broken'), repoInfo('good')]),
    'GET /repos/me/broken/rules/branches/main': ok([]),
    'GET /repos/me/broken/branches/main/protection': missing,
    'GET /repos/me/broken/contents': forbidden,
    'GET /repos/me/broken/contents/.github/workflows': missing,
    ...healthy('good'),
  });
  assert.equal(code, 1);
  assert.deepEqual(lines, [
    "! broken: Couldn't list /repos/me/broken/: HTTP 403",
    '✓ good: all checks pass',
    '? good: ci-badge passes, so its exception can go from policy.json',
    '2 repos audited.',
  ]);
});

test('--repo for a repo that cannot be read is an error', async () => {
  await assert.rejects(runCli({ 'GET /repos/me/nope': missing }, ['--repo', 'nope']), /Couldn't read me\/nope: HTTP 404/);
});

test('--repo without a name is a usage error', async () => {
  const { code, lines } = await runCli({}, ['--repo']);
  assert.equal(code, 2);
  assert.deepEqual(lines, ['--repo needs a repo name.']);
});

test('an invalid policy is a usage error', async () => {
  const { code, lines } = await runCli({}, [], { owner: 'me', ignore: { x: '' } });
  assert.equal(code, 2);
  assert.deepEqual(lines, ['policy.json: ignore.x needs a reason.']);
});

test('a policy without ignore or exceptions audits every repo with every check', async () => {
  const { lines } = await runCli(
    { 'GET /user/repos?affiliation=owner&per_page=100&page=1': ok([repoInfo('good')]), ...healthy('good') },
    [],
    { owner: 'me' },
  );
  assert.deepEqual(lines, ['✓ good: all checks pass', '1 repos audited.']);
});
