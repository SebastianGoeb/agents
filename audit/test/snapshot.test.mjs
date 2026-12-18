import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collectSnapshot } from '../src/snapshot.mjs';
import { fakeApi, forbidden, missing, ok } from './fake-api.mjs';

const repo = { full_name: 'me/app', default_branch: 'feature/x' };
const base = '/repos/me/app';
const file = (name) => ({ type: 'file', name });

const routes = (overrides = {}) => ({
  [`GET ${base}/rules/branches/feature%2Fx`]: ok([]),
  [`GET ${base}/branches/feature%2Fx/protection`]: missing,
  [`GET ${base}/contents`]: ok([file('README.md'), file('package.json'), file('index.ts'), { type: 'dir', name: 'src' }]),
  [`GET ${base}/contents/.github/workflows`]: ok([file('pr.yml')]),
  [`GET ${base}/contents/README.md`]: ok('# App'),
  [`GET ${base}/contents/package.json`]: ok('{}'),
  [`GET ${base}/contents/.github/workflows/pr.yml`]: ok('on: pull_request'),
  ...overrides,
});

test('reads the branch rules, and the files the checks care about', async () => {
  const snapshot = await collectSnapshot(fakeApi(routes()), repo);
  assert.deepEqual(snapshot, {
    repo,
    rules: ok([]),
    protection: missing,
    files: { 'README.md': '# App', 'package.json': '{}', '.github/workflows/pr.yml': 'on: pull_request' },
  });
});

test('unreadable rules and protection are kept as they are, for the checks to judge', async () => {
  const api = fakeApi(routes({ [`GET ${base}/branches/feature%2Fx/protection`]: forbidden }));
  assert.deepEqual((await collectSnapshot(api, repo)).protection, forbidden);
});

test('an empty repo and a repo without workflows have no files', async () => {
  const api = fakeApi(routes({ [`GET ${base}/contents`]: missing, [`GET ${base}/contents/.github/workflows`]: missing }));
  assert.deepEqual((await collectSnapshot(api, repo)).files, {});
});

test('a listing that fails stops the audit of the repo', async () => {
  const api = fakeApi(routes({ [`GET ${base}/contents`]: forbidden }));
  await assert.rejects(collectSnapshot(api, repo), /Couldn't list \/repos\/me\/app\/: HTTP 403/);
});

test('a file that cannot be read stops the audit instead of reading as "missing"', async () => {
  const api = fakeApi(routes({ [`GET ${base}/contents/README.md`]: forbidden }));
  await assert.rejects(collectSnapshot(api, repo), /Couldn't read me\/app\/README.md: HTTP 403/);
});
