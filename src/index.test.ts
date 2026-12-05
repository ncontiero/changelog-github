import type { CommitInfo, PullRequestInfo } from "@changesets/get-github-info";
import { parseChangesetFile as parse } from "@changesets/parse";
import { afterEach, describe, expect, it, vi } from "vitest";
import changelogFunctions from ".";

const { getReleaseLine } = changelogFunctions;

const repo = "ncontiero/dkcutter";

interface ChangeData {
  author: string;
  repo: string;
  commit: string;
  pull: number | null;
}
interface ExcludeOptions {
  /**
   * Exclude the PR from the release line.
   * @default false
   */
  pr?: boolean;
  /**
   * Exclude the user from the release line.
   * @default false
   */
  user?: boolean;
  /**
   * Exclude the commit from the release line.
   * @default false
   */
  commit?: boolean;
}

const changes: ChangeData[] = [
  {
    commit: "bf8e488",
    author: "ncontiero",
    pull: 134,
    repo,
  },
  {
    commit: "3ccbd2c",
    author: "ncontiero",
    pull: null,
    repo,
  },
];

vi.mock(
  "@changesets/get-github-info",
  (): typeof import("@changesets/get-github-info") => {
    const urls = {
      commit: (data: ChangeData) =>
        `https://github.com/${data.repo}/commit/${data.commit}`,
      pull: (data: ChangeData) =>
        `https://github.com/${data.repo}/pull/${data.pull}`,
      author: (data: ChangeData) => `https://github.com/${data.author}`,
    };

    return {
      async getCommitInfo({ commit, repo }): Promise<CommitInfo> {
        const data = changes.find((c) => c.commit === commit);
        if (!data) {
          throw new Error(`No commit found`);
        }
        expect(commit).toBe(data.commit);
        expect(repo).toBe(data.repo);

        return Promise.resolve({
          commit: {
            sha: data.commit,
            url: urls.commit(data),
            markdownLink: `[\`${data.commit}\`](${urls.commit(data)})`,
          },
          author: {
            login: data.author,
            url: urls.author(data),
            markdownLink: `[@${data.author}](${urls.author(data)})`,
          },
          pull:
            data.pull != null
              ? {
                  number: data.pull,
                  url: urls.pull(data),
                  markdownLink: `[#${data.pull}](${urls.pull(data)})`,
                }
              : undefined,
        });
      },
      async getPullRequestInfo({ pull, repo }): Promise<PullRequestInfo> {
        const data = changes.find((c) => c.pull === pull);
        if (!data || data.pull == null) {
          throw new Error(`No pull request found`);
        }
        expect(pull).toBe(data.pull);
        expect(repo).toBe(data.repo);
        return Promise.resolve({
          commit: {
            sha: data.commit,
            url: urls.commit(data),
            markdownLink: `[\`${data.commit}\`](${urls.commit(data)})`,
          },
          author: {
            login: data.author,
            url: urls.author(data),
            markdownLink: `[@${data.author}](${urls.author(data)})`,
          },
          pull: {
            number: data.pull,
            url: urls.pull(data),
            markdownLink: `[#${data.pull}](${urls.pull(data)})`,
          },
        });
      },
    };
  },
);

const getChangeset = (
  content: string,
  commit: string | undefined,
  exclude?: ExcludeOptions,
  ignoreUsers?: string[],
) => {
  return [
    {
      ...parse(
        `---
  pkg: "minor"
  ---

  something
  ${content}
  `,
      ),
      id: "some-id",
      commit,
    },
    "minor",
    { repo, exclude, ignoreUsers },
  ] as const;
};

const getChangesetWithMetadata = (
  metadataYaml: string,
  commit: string | undefined,
  summaryContent = "",
  exclude?: ExcludeOptions,
  ignoreUsers?: string[],
) => {
  return [
    {
      ...parse(
        `---
pkg: "minor"
_:
${metadataYaml}
---

something
${summaryContent}
`,
      ),
      id: "some-id",
      commit,
    },
    "minor",
    { repo, exclude, ignoreUsers },
  ] as const;
};

const changeData = changes[0];
const changeDataWithoutPullRequest = changes[1];

describe.each([changeData.commit, "wrongcommit", undefined])(
  "with commit from changeset of %s",
  (commitFromChangeset) => {
    describe.each(["pr", "pull request", "pull"])(
      "override pr with %s keyword",
      (keyword) => {
        it.each(["with #", "without #"] as const)("%s", async (kind) => {
          expect(
            await getReleaseLine(
              ...getChangeset(
                `${keyword}: ${kind === "with #" ? "#" : ""}${changeData.pull}`,
                commitFromChangeset,
              ),
            ),
          ).toEqual(
            `\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@ncontiero](https://github.com/ncontiero)! - something\n`,
          );
        });
      },
    );
    it("overrides commit with commit keyword", async () => {
      expect(
        await getReleaseLine(
          ...getChangeset(`commit: ${changeData.commit}`, commitFromChangeset),
        ),
      ).toEqual(
        `\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@ncontiero](https://github.com/ncontiero)! - something\n`,
      );
    });
  },
);

it("with multiple authors", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset(
        ["author: @Andarist", "author: @mitchellhamilton"].join("\n"),
        changeData.commit,
      ),
    ),
  ).toMatchInlineSnapshot(`
    "
    
    - [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@Andarist](https://github.com/Andarist), [@mitchellhamilton](https://github.com/mitchellhamilton)! - something
    "
  `);
});

it("change without a pull release", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset(
        "author: @ncontiero",
        changeDataWithoutPullRequest.commit,
      ),
    ),
  ).toMatchInlineSnapshot(`
    "
    
    - [\`3ccbd2c\`](https://github.com/ncontiero/dkcutter/commit/3ccbd2c) Thanks [@ncontiero](https://github.com/ncontiero)! - something
    "
  `);
});

it("change without a pull release, exclude option", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset("author: @ncontiero", changeData.commit, { pr: true }),
    ),
  ).toMatchInlineSnapshot(`
    "

    - [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@ncontiero](https://github.com/ncontiero)! - something
    "
  `);
});

it("change without a pull release and user", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset(
        "author: @ncontiero",
        changeDataWithoutPullRequest.commit,
        {
          user: true,
        },
      ),
    ),
  ).toMatchInlineSnapshot(`
    "

    - [\`3ccbd2c\`](https://github.com/ncontiero/dkcutter/commit/3ccbd2c) - something
    "
  `);
});

it("change without a pull release and user, exclude option", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset("author: @ncontiero", changeData.commit, {
        user: true,
        pr: true,
      }),
    ),
  ).toMatchInlineSnapshot(`
    "

    - [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) - something
    "
  `);
});

it("change with a pull release and without user", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset("author: @ncontiero", changeData.commit, { user: true }),
    ),
  ).toMatchInlineSnapshot(`
    "

    - [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) - something
    "
  `);
});

it("change without a commit, exclude option", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset("author: @ncontiero", changeData.commit, {
        commit: true,
      }),
    ),
  ).toMatchInlineSnapshot(`
    "

    - [#134](https://github.com/ncontiero/dkcutter/pull/134) Thanks [@ncontiero](https://github.com/ncontiero)! - something
    "
  `);
});

it("change without a commit and pull release, exclude option", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset("author: @ncontiero", changeData.commit, {
        commit: true,
        pr: true,
      }),
    ),
  ).toMatchInlineSnapshot(`
    "

    - Thanks [@ncontiero](https://github.com/ncontiero)! - something
    "
  `);
});

it("change without a commit, pull release and user, exclude option", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset("author: @ncontiero", changeData.commit, {
        commit: true,
        pr: true,
        user: true,
      }),
    ),
  ).toMatchInlineSnapshot(`
    "

    - something
    "
  `);
});

it("override pr, commit, and author simultaneously", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset(
        ["pr: #134", "commit: 5d18840", "author: @ncontiero"].join("\n"),
        undefined,
      ),
    ),
  ).toMatchInlineSnapshot(`
    "

    - [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`5d18840\`](https://github.com/ncontiero/dkcutter/commit/5d18840) Thanks [@ncontiero](https://github.com/ncontiero)! - something
    "
  `);
});

it("override with user keyword instead of author", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset("user: @ncontiero", changeData.commit),
    ),
  ).toMatchInlineSnapshot(`
    "

    - [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@ncontiero](https://github.com/ncontiero)! - something
    "
  `);
});

it("ignoreUsers excludes the author from getInfo", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset("", changeData.commit, undefined, ["ncontiero"]),
    ),
  ).toMatchInlineSnapshot(`
    "

    - [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) - something
    "
  `);
});

it("ignoreUsers excludes the author from summary override", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset("author: @ncontiero", changeData.commit, undefined, [
        "ncontiero",
      ]),
    ),
  ).toMatchInlineSnapshot(`
    "

    - [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) - something
    "
  `);
});

it("ignoreUsers excludes only the ignored author when multiple exist", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset(
        ["author: @ncontiero", "author: @someone"].join("\n"),
        changeData.commit,
        undefined,
        ["ncontiero"],
      ),
    ),
  ).toMatchInlineSnapshot(`
    "

    - [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@someone](https://github.com/someone)! - something
    "
  `);
});

it("ignoreUsers is case-insensitive", async () => {
  expect(
    await getReleaseLine(
      ...getChangeset("author: @NContiero", changeData.commit, undefined, [
        "ncontiero",
      ]),
    ),
  ).toMatchInlineSnapshot(`
    "

    - [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) - something
    "
  `);
});

describe("frontmatter metadata overrides", () => {
  it.each([
    ["pr number", `  pr: ${changeData.pull}`],
    ["pr string with #", `  pr: "#${changeData.pull}"`],
    ["pull alias", `  pull: ${changeData.pull}`],
  ])("overrides pr via metadata (%s)", async (_, yaml) => {
    expect(
      await getReleaseLine(...getChangesetWithMetadata(yaml, undefined)),
    ).toEqual(
      `\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@ncontiero](https://github.com/ncontiero)! - something\n`,
    );
  });

  it("overrides commit via metadata alone and with pr", async () => {
    expect(
      await getReleaseLine(
        ...getChangesetWithMetadata(
          `  commit: ${changeData.commit}`,
          undefined,
        ),
      ),
    ).toEqual(
      `\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@ncontiero](https://github.com/ncontiero)! - something\n`,
    );

    expect(
      await getReleaseLine(
        ...getChangesetWithMetadata(
          [`  pr: ${changeData.pull}`, `  commit: 5d18840`].join("\n"),
          undefined,
        ),
      ),
    ).toEqual(
      `\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`5d18840\`](https://github.com/ncontiero/dkcutter/commit/5d18840) Thanks [@ncontiero](https://github.com/ncontiero)! - something\n`,
    );
  });

  it("overrides single author/user via metadata with or without @", async () => {
    expect(
      await getReleaseLine(
        ...getChangesetWithMetadata(
          `  author: "@ncontiero"`,
          changeData.commit,
        ),
      ),
    ).toEqual(
      `\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@ncontiero](https://github.com/ncontiero)! - something\n`,
    );

    expect(
      await getReleaseLine(
        ...getChangesetWithMetadata(`  user: someone`, changeData.commit),
      ),
    ).toEqual(
      `\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@someone](https://github.com/someone)! - something\n`,
    );
  });

  it("overrides multiple authors/users via metadata arrays", async () => {
    expect(
      await getReleaseLine(
        ...getChangesetWithMetadata(
          ["  authors:", "    - '@Andarist'", "    - mitchellhamilton"].join(
            "\n",
          ),
          changeData.commit,
        ),
      ),
    ).toEqual(
      `\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@Andarist](https://github.com/Andarist), [@mitchellhamilton](https://github.com/mitchellhamilton)! - something\n`,
    );
  });

  it("applies ignoreUsers and exclude options with metadata overrides", async () => {
    expect(
      await getReleaseLine(
        ...getChangesetWithMetadata(
          ["  pr: 134", "  users:", "    - ncontiero", "    - someone"].join(
            "\n",
          ),
          undefined,
          "",
          { commit: true },
          ["NContiero"],
        ),
      ),
    ).toEqual(
      `\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) Thanks [@someone](https://github.com/someone)! - something\n`,
    );
  });

  it("prefers metadata over summary overrides while stripping summary directives and deduplicating users", async () => {
    expect(
      await getReleaseLine(
        ...getChangesetWithMetadata(
          [
            `  pr: ${changeData.pull}`,
            `  commit: 5d18840`,
            `  author: ncontiero`,
          ].join("\n"),
          undefined,
          [
            "pr: #999",
            "commit: deadbeef",
            "author: @ncontiero",
            "author: @someone",
          ].join("\n"),
        ),
      ),
    ).toEqual(
      `\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`5d18840\`](https://github.com/ncontiero/dkcutter/commit/5d18840) Thanks [@ncontiero](https://github.com/ncontiero), [@someone](https://github.com/someone)! - something\n`,
    );
  });

  it("ignores invalid metadata values and falls back cleanly", async () => {
    expect(
      await getReleaseLine(
        ...getChangesetWithMetadata(
          [
            `  pr: "invalid"`,
            `  commit: ""`,
            `  authors:`,
            `    - 123`,
            `    - ""`,
          ].join("\n"),
          changeData.commit,
        ),
      ),
    ).toEqual(
      `\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@ncontiero](https://github.com/ncontiero)! - something\n`,
    );
  });
});

describe("environment variable fallback", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("falls back to GITHUB_REPOSITORY when options.repo is omitted", async () => {
    vi.stubEnv("GITHUB_REPOSITORY", repo);

    const [changeset, type] = getChangeset("", changeData.commit);
    expect(await getReleaseLine(changeset, type, {})).toEqual(
      `\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`bf8e488\`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@ncontiero](https://github.com/ncontiero)! - something\n`,
    );
  });

  it("uses GITHUB_SERVER_URL and strips trailing slashes for overridden commit and user links", async () => {
    vi.stubEnv("GITHUB_SERVER_URL", "https://github.enterprise.local///");

    expect(
      await getReleaseLine(
        ...getChangesetWithMetadata(
          [
            `  pr: ${changeData.pull}`,
            `  commit: 5d18840`,
            `  author: ncontiero`,
          ].join("\n"),
          undefined,
        ),
      ),
    ).toEqual(
      `\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [\`5d18840\`](https://github.enterprise.local/ncontiero/dkcutter/commit/5d18840) Thanks [@ncontiero](https://github.enterprise.local/ncontiero)! - something\n`,
    );
  });

  it("throws when neither options.repo nor GITHUB_REPOSITORY is set", async () => {
    vi.stubEnv("GITHUB_REPOSITORY", "");

    const [changeset, type] = getChangeset("", changeData.commit);
    await expect(getReleaseLine(changeset, type, {})).rejects.toThrow(
      "GITHUB_REPOSITORY",
    );
  });
});

describe("issue reference auto-linking", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("links bare #123 references in first and continuation lines", async () => {
    const [changeset, type, opts] = getChangeset("", changeData.commit);

    expect(
      await getReleaseLine(
        {
          ...changeset,
          summary:
            "Fixes #42 and relates to #100\n\nSee #7 for details and #0 / foo#123 untouched",
        },
        type,
        opts,
      ),
    ).toEqual(
      [
        "",
        "",
        "- [#134](https://github.com/ncontiero/dkcutter/pull/134) [`bf8e488`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@ncontiero](https://github.com/ncontiero)! - Fixes [#42](https://github.com/ncontiero/dkcutter/issues/42) and relates to [#100](https://github.com/ncontiero/dkcutter/issues/100)",
        "  ",
        "  See [#7](https://github.com/ncontiero/dkcutter/issues/7) for details and #0 / foo#123 untouched",
      ].join("\n"),
    );
  });

  it("preserves existing markdown links without double-linking", async () => {
    const [changeset, type, opts] = getChangeset("", changeData.commit);

    expect(
      await getReleaseLine(
        {
          ...changeset,
          summary: "Already linked [#42](https://example.com/42) and bare #43",
        },
        type,
        opts,
      ),
    ).toEqual(
      "\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [`bf8e488`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@ncontiero](https://github.com/ncontiero)! - Already linked [#42](https://example.com/42) and bare [#43](https://github.com/ncontiero/dkcutter/issues/43)\n",
    );
  });

  it("respects GITHUB_SERVER_URL when linking issue references", async () => {
    vi.stubEnv("GITHUB_SERVER_URL", "https://github.enterprise.local");

    const [changeset, type, opts] = getChangeset("", changeData.commit);

    expect(
      await getReleaseLine({ ...changeset, summary: "Fixes #42" }, type, opts),
    ).toEqual(
      "\n\n- [#134](https://github.com/ncontiero/dkcutter/pull/134) [`bf8e488`](https://github.com/ncontiero/dkcutter/commit/bf8e488) Thanks [@ncontiero](https://github.com/ncontiero)! - Fixes [#42](https://github.enterprise.local/ncontiero/dkcutter/issues/42)\n",
    );
  });
});
