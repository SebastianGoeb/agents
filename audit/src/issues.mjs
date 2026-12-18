export const LABEL = 'repo-audit';
const MARKER = /^<!-- repo-audit: (.*) -->/;

/** The issue body: one entry per finding, led by a marker that records their ids. */
export function renderIssue(findings, { owner, repo }) {
  const items = findings.map(({ title, detail, fix }) => `- **${title}.** ${detail}\n  Fix: ${fix.startsWith('gh ') ? `\`${fix}\`` : fix}`);
  return [
    `<!-- repo-audit: ${findings.map(({ id }) => id).join(',')} -->`,
    `\`${repo}\` doesn't meet these repo checks:`,
    '',
    ...items,
    '',
    `Fix them, or exempt a check with a reason in [\`audit/policy.json\`](https://github.com/${owner}/agents/blob/main/audit/policy.json). This issue closes itself once the next weekly audit passes. Agents: load the \`repo-audit\` skill.`,
  ].join('\n');
}

// Only called for issues that matched MARKER.
const idsOf = (body) => MARKER.exec(body)[1].split(',').filter(Boolean);

/**
 * Make the repo's audit issue match its findings: open it when something fails,
 * keep it current (and comment when the set of failing checks changes), and close
 * it when everything passes. An unchanged issue is left alone, so nothing nags.
 *
 * @returns {Promise<'created'|'updated'|'closed'|'unchanged'|'none'>}
 */
export async function syncIssue(api, { owner, repo, findings, dryRun = false }) {
  const base = `/repos/${owner}/${repo}`;
  const listed = await api.get(`${base}/issues?labels=${LABEL}&state=open&per_page=100`);
  if (listed.status !== 200) throw new Error(`Couldn't list issues of ${repo}: HTTP ${listed.status}`);
  const existing = listed.body.find((issue) => !issue.pull_request && MARKER.test(issue.body ?? ''));

  const write = async (method, path, body) => {
    if (dryRun) return;
    const { status } = await api.send(method, `${base}${path}`, body);
    if (status >= 300) throw new Error(`${method} ${path} on ${repo} failed: HTTP ${status}`);
  };

  if (!findings.length) {
    if (!existing) return 'none';
    await write('POST', `/issues/${existing.number}/comments`, { body: 'All repo checks pass now. Closing.' });
    await write('PATCH', `/issues/${existing.number}`, { state: 'closed', state_reason: 'completed' });
    return 'closed';
  }

  const title = `Repo audit: ${findings.length} ${findings.length === 1 ? 'check' : 'checks'} failing`;
  const body = renderIssue(findings, { owner, repo });

  if (!existing) {
    if (!dryRun) {
      // The label may already exist (422); only the issue itself must succeed.
      await api.send('POST', `${base}/labels`, { name: LABEL, color: '0e8a16', description: 'Weekly repo audit findings' });
    }
    await write('POST', '/issues', { title, body, labels: [LABEL], assignees: [owner] });
    return 'created';
  }

  if (existing.body === body && existing.title === title) return 'unchanged';
  await write('PATCH', `/issues/${existing.number}`, { title, body });
  const before = idsOf(existing.body);
  const now = findings.map(({ id }) => id);
  const added = now.filter((id) => !before.includes(id));
  const resolved = before.filter((id) => !now.includes(id));
  if (added.length || resolved.length) {
    const lines = [...added.map((id) => `- New: \`${id}\``), ...resolved.map((id) => `- Fixed: \`${id}\``)];
    await write('POST', `/issues/${existing.number}/comments`, { body: lines.join('\n') });
  }
  return 'updated';
}
