import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApi, getAll } from '../src/github.mjs';
import { fakeApi, ok } from './fake-api.mjs';

/** A fetch that records requests and answers with `text` and `status`. */
const fakeFetch = (text, status = 200) => {
  const requests = [];
  const fetch = async (url, init) => {
    requests.push({ url, ...init });
    return { status, text: async () => text };
  };
  return { fetch, requests };
};

test('GET sends the token and parses JSON', async () => {
  const { fetch, requests } = fakeFetch('{"a":1}');
  const response = await createApi({ token: 't0k', fetch }).get('/repos/me/app');
  assert.deepEqual(response, { status: 200, body: { a: 1 } });
  assert.equal(requests[0].url, 'https://api.github.com/repos/me/app');
  assert.equal(requests[0].method, 'GET');
  assert.equal(requests[0].headers.Authorization, 'Bearer t0k');
  assert.equal(requests[0].headers.Accept, 'application/vnd.github+json');
  assert.equal(requests[0].body, undefined);
});

test('raw GET asks for the file text and does not parse it', async () => {
  const { fetch, requests } = fakeFetch('{"scripts": {}}');
  const response = await createApi({ token: 't', fetch }).get('/repos/me/app/contents/package.json', { raw: true });
  assert.deepEqual(response, { status: 200, body: '{"scripts": {}}' });
  assert.equal(requests[0].headers.Accept, 'application/vnd.github.raw+json');
});

test('an error status is returned, not thrown', async () => {
  const { fetch } = fakeFetch('{"message":"Not Found"}', 404);
  assert.deepEqual(await createApi({ token: 't', fetch }).get('/x'), { status: 404, body: { message: 'Not Found' } });
});

test('an empty response has an empty body', async () => {
  const { fetch } = fakeFetch('', 204);
  assert.deepEqual(await createApi({ token: 't', fetch }).send('DELETE', '/x'), { status: 204, body: '' });
});

test('send posts the body as JSON', async () => {
  const { fetch, requests } = fakeFetch('{}', 201);
  await createApi({ token: 't', fetch }).send('POST', '/x', { title: 'hi' });
  assert.equal(requests[0].method, 'POST');
  assert.equal(requests[0].body, '{"title":"hi"}');
  assert.equal(requests[0].headers['Content-Type'], 'application/json');
});

test('getAll follows pages until one is short', async () => {
  const page = (n, size) => ok(Array.from({ length: size }, (_, i) => `${n}.${i}`));
  const api = fakeApi({
    'GET /things?per_page=100&page=1': page(1, 100),
    'GET /things?per_page=100&page=2': page(2, 1),
  });
  assert.equal((await getAll(api, '/things')).length, 101);
});

test('getAll appends to an existing query', async () => {
  const api = fakeApi({ 'GET /things?a=b&per_page=100&page=1': ok(['x']) });
  assert.deepEqual(await getAll(api, '/things?a=b'), ['x']);
});

test('getAll fails on an error status', async () => {
  const api = fakeApi({ 'GET /things?per_page=100&page=1': { status: 401, body: {} } });
  await assert.rejects(getAll(api, '/things'), /GET \/things failed: HTTP 401/);
});
