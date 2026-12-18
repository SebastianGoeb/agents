import { CHECKS } from './checks.mjs';

/**
 * Run every check against a snapshot.
 *
 * @param snapshot see snapshot.mjs
 * @param exceptions check id → reason, for checks this repo is exempt from
 * @returns {{findings, errors, staleExceptions}}
 *   `findings`: failed checks (they go into the repo's issue);
 *   `errors`: checks the audit couldn't evaluate (they fail the run);
 *   `staleExceptions`: exempted checks that pass anyway (the exception can go).
 */
export function auditRepo(snapshot, exceptions = {}) {
  const findings = [];
  const errors = [];
  const staleExceptions = [];
  for (const check of CHECKS) {
    const result = check.run(snapshot);
    const entry = { id: check.id, title: check.title, detail: result.detail, fix: result.fix };
    if (check.id in exceptions) {
      if (result.status === 'pass') staleExceptions.push(check.id);
    } else if (result.status === 'fail') {
      findings.push(entry);
    } else if (result.status === 'error') {
      errors.push(entry);
    }
  }
  return { findings, errors, staleExceptions };
}

/**
 * Problems in policy.json, as readable messages (empty if it is valid).
 * Every exemption needs a reason, so exceptions stay deliberate and reviewable.
 */
export function policyProblems(policy) {
  const problems = [];
  const known = new Set(CHECKS.map((check) => check.id));
  if (!policy.owner) problems.push('`owner` is missing.');
  for (const [repo, reason] of Object.entries(policy.ignore ?? {})) {
    if (!reason) problems.push(`ignore.${repo} needs a reason.`);
  }
  for (const [repo, exceptions] of Object.entries(policy.exceptions ?? {})) {
    for (const [id, reason] of Object.entries(exceptions)) {
      if (!known.has(id)) problems.push(`exceptions.${repo}.${id} is not a check (known: ${[...known].join(', ')}).`);
      if (!reason) problems.push(`exceptions.${repo}.${id} needs a reason.`);
    }
  }
  return problems;
}
