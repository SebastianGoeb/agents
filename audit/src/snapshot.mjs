import { isInterestingFile } from './checks.mjs';

/**
 * Everything the checks need to know about one repo, read in a handful of calls.
 * `rules` and `protection` keep their HTTP status: 404 means "not configured",
 * anything else but 200 means the audit can't tell.
 *
 * @param repo a repository object from the GitHub API
 * @returns {{repo, rules, protection, files}} `files` maps path to text.
 */
export async function collectSnapshot(api, repo) {
  const base = `/repos/${repo.full_name}`;
  const branch = encodeURIComponent(repo.default_branch);
  const [rules, protection, root, workflows] = await Promise.all([
    api.get(`${base}/rules/branches/${branch}`),
    api.get(`${base}/branches/${branch}/protection`),
    api.get(`${base}/contents`),
    api.get(`${base}/contents/.github/workflows`),
  ]);

  const paths = [...listing(root, base, ''), ...listing(workflows, base, '.github/workflows/')].filter(isInterestingFile);
  const texts = await Promise.all(
    paths.map(async (path) => {
      const { status, body } = await api.get(`${base}/contents/${path}`, { raw: true });
      if (status !== 200) throw new Error(`Couldn't read ${repo.full_name}/${path}: HTTP ${status}`);
      return body;
    }),
  );
  return { repo, rules, protection, files: Object.fromEntries(paths.map((path, i) => [path, texts[i]])) };
}

/** File paths of a contents listing. 404 is an empty repo or a missing folder. */
function listing({ status, body }, base, prefix) {
  if (status === 404) return [];
  if (status !== 200) throw new Error(`Couldn't list ${base}/${prefix}: HTTP ${status}`);
  return body.filter((entry) => entry.type === 'file').map((entry) => prefix + entry.name);
}
