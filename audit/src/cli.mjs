import { auditRepo, policyProblems } from './audit.mjs';
import { getAll } from './github.mjs';
import { syncIssue } from './issues.mjs';
import { collectSnapshot } from './snapshot.mjs';

/** The repos to audit: owned, not forks, not archived, not ignored in the policy. */
async function listRepos(api, policy, only) {
  const repos = only
    ? await api.get(`/repos/${policy.owner}/${only}`).then(({ status, body }) => {
        if (status !== 200) throw new Error(`Couldn't read ${policy.owner}/${only}: HTTP ${status}`);
        return [body];
      })
    : await getAll(api, '/user/repos?affiliation=owner');
  return repos.filter(
    (repo) => repo.owner.login === policy.owner && !repo.fork && !repo.archived && !(repo.name in (policy.ignore ?? {})),
  );
}

/**
 * Audit every repo and sync its issue.
 *
 *   --dry-run     report only; don't touch any issue
 *   --repo NAME   audit just this repo
 *
 * @returns {Promise<number>} the exit code: 0 all audited (deficiencies are
 *   reported as issues, not failures), 1 something couldn't be audited, 2 bad usage.
 */
export async function run({ argv, api, policy, log }) {
  const dryRun = argv.includes('--dry-run');
  const only = argv.includes('--repo') ? argv[argv.indexOf('--repo') + 1] : undefined;
  if (argv.includes('--repo') && !only) {
    log('--repo needs a repo name.');
    return 2;
  }
  const problems = policyProblems(policy);
  if (problems.length) {
    problems.forEach((problem) => log(`policy.json: ${problem}`));
    return 2;
  }

  let failed = false;
  const repos = await listRepos(api, policy, only);
  for (const repo of repos) {
    try {
      const snapshot = await collectSnapshot(api, repo);
      const { findings, errors, staleExceptions } = auditRepo(snapshot, policy.exceptions?.[repo.name]);
      const action = await syncIssue(api, { owner: policy.owner, repo: repo.name, findings, dryRun });
      const issue = { none: '', unchanged: ', issue unchanged', created: ', issue created', updated: ', issue updated', closed: ', issue closed' }[action];
      log(`${findings.length ? '✗' : '✓'} ${repo.name}: ${findings.length ? findings.map(({ id }) => id).join(', ') : 'all checks pass'}${issue}${dryRun ? ' (dry run)' : ''}`);
      for (const { id, detail } of errors) {
        failed = true;
        log(`! ${repo.name}: couldn't check ${id}: ${detail}`);
      }
      for (const id of staleExceptions) log(`? ${repo.name}: ${id} passes, so its exception can go from policy.json`);
    } catch (error) {
      failed = true;
      log(`! ${repo.name}: ${error.message}`);
    }
  }
  log(`${repos.length} repos audited.`);
  return failed ? 1 : 0;
}
