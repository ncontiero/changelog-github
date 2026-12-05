import type { ChangelogFunctions } from "@changesets/types";

import { getCommitInfo, getPullRequestInfo } from "@changesets/get-github-info";
import { getRepo, readEnv } from "./env.ts";
import { linkifyIssueRefs } from "./markdown.ts";
import { resolveOverrides } from "./overrides.ts";

interface Options {
  repo?: string;
  exclude?: {
    pr?: boolean;
    user?: boolean;
    commit?: boolean;
  };
  ignoreUsers?: string[];
}

const changelogFunctions: ChangelogFunctions = {
  getDependencyReleaseLine: async (
    changesets,
    dependenciesUpdated,
    options,
  ) => {
    const repo = await getRepo(options);
    if (dependenciesUpdated.length === 0) return "";

    const changesetLink = `- Updated dependencies [${(
      await Promise.all(
        changesets.map(async (cs) => {
          if (cs.commit) {
            const info = await getCommitInfo({ repo, commit: cs.commit });
            return info?.commit.markdownLink ?? `\`${cs.commit.slice(0, 7)}\``;
          }
        }),
      )
    )
      .filter((_) => _)
      .join(", ")}]:`;

    const updatedDependenciesList = dependenciesUpdated.map(
      (dependency) => `  - ${dependency.name}@${dependency.newVersion}`,
    );

    return [changesetLink, ...updatedDependenciesList].join("\n");
  },
  getReleaseLine: async (changeset, _, opts) => {
    const options = opts as unknown as Options | undefined;
    const repo = await getRepo(opts);
    const { GITHUB_SERVER_URL } = await readEnv();

    const { exclude } = options ?? {};
    const excludePr = exclude?.pr || false;
    const excludeUser = exclude?.user || false;
    const excludeCommit = exclude?.commit || false;

    const ignoreUsers = new Set(
      (options?.ignoreUsers || []).map((u) => u.toLowerCase()),
    );

    const {
      pr: prOverride,
      commit: commitOverride,
      users: usersOverride,
      summary: replacedChangelog,
    } = resolveOverrides(changeset);

    const [firstLine, ...futureLines] = replacedChangelog
      .split("\n")
      .map((l) => l.trimEnd());

    let userLogin: string | undefined = undefined;
    const links: { commit?: string; pull?: string; user?: string } = {
      commit: undefined,
      pull: undefined,
      user: undefined,
    };

    const commitToFetchFrom = commitOverride || changeset.commit;
    if (prOverride != null) {
      const info = await getPullRequestInfo({ pull: prOverride, repo });
      links.commit = info?.commit?.markdownLink;
      links.pull = info?.pull.markdownLink;
      links.user = info?.author?.markdownLink;
      userLogin = info?.author?.login;

      if (commitOverride) {
        const shortCommitId = commitOverride.slice(0, 7);
        links.commit = `[\`${shortCommitId}\`](${GITHUB_SERVER_URL}/${repo}/commit/${commitOverride})`;
      }
    } else if (commitToFetchFrom) {
      const info = await getCommitInfo({ commit: commitToFetchFrom, repo });
      links.commit = info?.commit.markdownLink;
      links.pull = info?.pull?.markdownLink;
      links.user = info?.author?.markdownLink;
      userLogin = info?.author?.login;
    }

    let users: string | undefined = undefined;
    if (usersOverride.size > 0) {
      const usersToThank = Array.from(usersOverride).filter(
        (u) => !ignoreUsers.has(u.toLowerCase()),
      );
      if (usersToThank.length > 0) {
        users = usersToThank
          .map((u) => `[@${u}](${GITHUB_SERVER_URL}/${u})`)
          .join(", ");
      }
    } else if (userLogin && !ignoreUsers.has(userLogin.toLowerCase())) {
      users = links.user;
    }

    const parts: string[] = [];
    if (links.pull && !excludePr) parts.push(links.pull);
    if (links.commit && !excludeCommit) parts.push(links.commit);
    if (users && !excludeUser) parts.push(`Thanks ${users}!`);

    const prefix = parts.length > 0 ? `${parts.join(" ")} - ` : "";
    const linkOpts = { serverUrl: GITHUB_SERVER_URL, repo };
    const summaryFirstLine = linkifyIssueRefs(firstLine, linkOpts);
    const summaryFutureLines = futureLines.map(
      (l) => `  ${linkifyIssueRefs(l, linkOpts)}`,
    );

    return `\n\n- ${prefix}${summaryFirstLine}\n${summaryFutureLines.join("\n")}`;
  },
};

export default changelogFunctions;
