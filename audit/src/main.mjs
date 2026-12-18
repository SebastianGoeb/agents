// Entry point: `GITHUB_TOKEN=… node src/main.mjs [--dry-run] [--repo NAME]`.
import { readFile } from 'node:fs/promises';
import { run } from './cli.mjs';
import { createApi } from './github.mjs';

if (!process.env.GITHUB_TOKEN) {
  console.error('Set GITHUB_TOKEN (see audit/README.md for the permissions it needs).');
  process.exit(2);
}
const policy = JSON.parse(await readFile(new URL('../policy.json', import.meta.url), 'utf8'));
const api = createApi({ token: process.env.GITHUB_TOKEN });
process.exitCode = await run({ argv: process.argv.slice(2), api, policy, log: console.log });
