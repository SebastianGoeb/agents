/**
 * An in-memory GitHub API for tests. `routes` maps "METHOD /path" to a response
 * ({status, body}) or a function of the request body returning one. A request to
 * an unlisted route fails the test loudly instead of returning something plausible.
 */
export function fakeApi(routes) {
  const calls = [];
  const respond = (method, path, body) => {
    const route = routes[`${method} ${path}`];
    if (!route) throw new Error(`Unexpected request: ${method} ${path}`);
    calls.push(`${method} ${path}`);
    return typeof route === 'function' ? route(body) : route;
  };
  return {
    calls,
    get: async (path) => respond('GET', path),
    send: async (method, path, body) => respond(method, path, body),
  };
}

export const ok = (body) => ({ status: 200, body });
export const created = { status: 201, body: {} };
export const missing = { status: 404, body: { message: 'Not Found' } };
export const forbidden = { status: 403, body: { message: 'Forbidden' } };
