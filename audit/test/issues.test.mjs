import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderIssue, syncIssue } from '../src/issues.mjs';
import { created, fakeApi, forbidden, ok } from './fake-api.mjs';

const target = { owner: 'me', repo: 'app' };
const listPath = 'GET /repos/me/app/issues?labels=repo-audit&state=open&per_page=100';

const badge = {
  id: 'ci-badge',
  title: 'The README shows a CI status badge',
  detail: 'The README has no workflow status badge.',
  fix: 'Add a badge.',
};
const squash = {
  id: 'squash-merge',
  title: 'Squash merging is enabled',
  detail: 'Squash merging is off.',
  fix: 'gh api -X PATCH repos/me/app -F allow_squash_merge=true',
};

test('the issue lists each finding with its fix', () => {
  assert.equal(
    renderIssue([squash, badge], target),
    `<!-- repo-audit: squash-merge,ci-badge -->
\`app\` doesn't meet these repo checks:

- **Squash merging is enabled.** Squash merging is off.
  Fix: \`gh api -X PATCH repos/me/app -F allow_squash_merge=true\`
- **The README shows a CI status badge.** The README has no workflow status badge.
  Fix: Add a badge.

Fix them, or exempt a check with a reason in [\`audit/policy.json\`](https://github.com/me/agents/blob/main/audit/policy.json). This issue closes itself once the next weekly audit passes. Agents: load the \`repo-audit\` skill.`,
  );
});

/** The open audit issue as the audit last wrote it. */
const issueFor = (findings, extra = {}) => ({
  number: 7,
  title: `Repo audit: ${findings.length} ${findings.length === 1 ? 'check' : 'checks'} failing`,
  body: renderIssue(findings, target),
  ...extra,
});

test('a failing repo without an issue gets one, assigned to the owner', async () => {
  const requests = [];
  const api = fakeApi({
    [listPath]: ok([]),
    'POST /repos/me/app/labels': { status: 422, body: {} }, // already exists: fine
    'POST /repos/me/app/issues': (body) => (requests.push(body), created),
  });
  assert.equal(await syncIssue(api, { ...target, findings: [badge] }), 'created');
  assert.deepEqual(requests, [
    { title: 'Repo audit: 1 check failing', body: renderIssue([badge], target), labels: ['repo-audit'], assignees: ['me'] },
  ]);
});

test('issues that are not the audit issue are left alone', async () => {
  const api = fakeApi({
    [listPath]: ok([
      { number: 1, body: 'Unrelated bug', title: 'Bug' },
      { number: 2, body: null, title: 'No body' },
      { number: 3, body: renderIssue([badge], target), pull_request: {}, title: 'A PR with the marker' },
    ]),
  });
  assert.equal(await syncIssue(api, { ...target, findings: [] }), 'none');
});

test('nothing failing and no issue: nothing happens', async () => {
  const api = fakeApi({ [listPath]: ok([]) });
  assert.equal(await syncIssue(api, { ...target, findings: [] }), 'none');
});

test('an unchanged issue is not touched, so nothing nags', async () => {
  const api = fakeApi({ [listPath]: ok([issueFor([badge])]) });
  assert.equal(await syncIssue(api, { ...target, findings: [badge] }), 'unchanged');
  assert.deepEqual(api.calls, [listPath]);
});

test('a changed set of findings updates the issue and comments what changed', async () => {
  const written = {};
  const api = fakeApi({
    [listPath]: ok([issueFor([badge, { ...squash, id: 'delete-branch' }])]),
    'PATCH /repos/me/app/issues/7': (body) => ((written.patch = body), ok({})),
    'POST /repos/me/app/issues/7/comments': (body) => ((written.comment = body), created),
  });
  assert.equal(await syncIssue(api, { ...target, findings: [badge, squash] }), 'updated');
  assert.equal(written.patch.title, 'Repo audit: 2 checks failing');
  assert.equal(written.patch.body, renderIssue([badge, squash], target));
  assert.deepEqual(written.comment, { body: '- New: `squash-merge`\n- Fixed: `delete-branch`' });
});

test('new detail for the same checks updates the issue without a comment', async () => {
  const api = fakeApi({
    [listPath]: ok([issueFor([badge])]),
    'PATCH /repos/me/app/issues/7': ok({}),
  });
  assert.equal(await syncIssue(api, { ...target, findings: [{ ...badge, detail: 'Different words.' }] }), 'updated');
  assert.deepEqual(api.calls, [listPath, 'PATCH /repos/me/app/issues/7']);
});

test('when everything passes, the issue is closed with a comment', async () => {
  const api = fakeApi({
    [listPath]: ok([issueFor([badge])]),
    'POST /repos/me/app/issues/7/comments': created,
    'PATCH /repos/me/app/issues/7': (body) => {
      assert.deepEqual(body, { state: 'closed', state_reason: 'completed' });
      return ok({});
    },
  });
  assert.equal(await syncIssue(api, { ...target, findings: [] }), 'closed');
});

test('a dry run reports what it would do and writes nothing', async () => {
  const create = fakeApi({ [listPath]: ok([]) });
  assert.equal(await syncIssue(create, { ...target, findings: [badge], dryRun: true }), 'created');
  const close = fakeApi({ [listPath]: ok([issueFor([badge])]) });
  assert.equal(await syncIssue(close, { ...target, findings: [], dryRun: true }), 'closed');
  assert.deepEqual([...create.calls, ...close.calls], [listPath, listPath]);
});

test('a failed listing or write is an error', async () => {
  await assert.rejects(
    syncIssue(fakeApi({ [listPath]: forbidden }), { ...target, findings: [badge] }),
    /Couldn't list issues of app: HTTP 403/,
  );
  const api = fakeApi({ [listPath]: ok([]), 'POST /repos/me/app/labels': created, 'POST /repos/me/app/issues': forbidden });
  await assert.rejects(syncIssue(api, { ...target, findings: [badge] }), /POST \/issues on app failed: HTTP 403/);
});
