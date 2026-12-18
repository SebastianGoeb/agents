const API = 'https://api.github.com';

/**
 * A minimal GitHub REST client. It never throws on an HTTP error status: callers
 * decide whether a 404 means "not configured" or a 403 means "token too weak".
 *
 * @returns {{get, send}} `get(path, {raw})` and `send(method, path, body)`; both
 *   resolve to `{status, body}`. With `raw`, `body` is the file's text.
 */
export function createApi({ token, fetch = globalThis.fetch }) {
  async function request(method, path, { body, raw = false } = {}) {
    const response = await fetch(API + path, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'repo-audit',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await response.text();
    return { status: response.status, body: raw || !text ? text : JSON.parse(text) };
  }

  return {
    get: (path, options) => request('GET', path, options),
    send: (method, path, body) => request(method, path, { body }),
  };
}

/** Every page of a list endpoint, or throws if any page fails. */
export async function getAll(api, path) {
  const items = [];
  const separator = path.includes('?') ? '&' : '?';
  let page = 0;
  let batch;
  do {
    page++;
    const { status, body } = await api.get(`${path}${separator}per_page=100&page=${page}`);
    if (status !== 200) throw new Error(`GET ${path} failed: HTTP ${status}`);
    batch = body;
    items.push(...batch);
  } while (batch.length === 100);
  return items;
}
