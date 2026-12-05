import type { ChangesetMeta, NewChangesetWithCommit } from "@changesets/types";

const PULL_REQUEST_REGEX = /^\s*(?:pr|pull|pull\s+request):\s*#?(\d+)/im;
const COMMIT_REGEX = /^\s*commit:\s*(\S+)/im;
const AUTHOR_REGEX = /^\s*(?:author|user):\s*@?(\S+)/gim;
const METADATA_PR_REGEX = /^#?(\d+)$/;
const LEADING_AT_REGEX = /^@/;

export interface ResolvedOverrides {
  pr?: number;
  commit?: string;
  users: Set<string>;
  summary: string;
}

function parsePrNumber(value: unknown): number | undefined {
  if (typeof value === "number") {
    return Number.isInteger(value) && value > 0 ? value : undefined;
  }
  if (typeof value === "string") {
    const match = METADATA_PR_REGEX.exec(value.trim());
    return match ? Number(match[1]) : undefined;
  }
  return undefined;
}

function normalizeUserValue(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const normalized = value.trim().replace(LEADING_AT_REGEX, "");
  return normalized || undefined;
}

function collectMetadataUsers(metadata: ChangesetMeta): string[] {
  const fields = [
    metadata.author,
    metadata.authors,
    metadata.user,
    metadata.users,
  ];
  const users: string[] = [];
  for (const field of fields) {
    if (Array.isArray(field)) {
      for (const item of field) {
        const user = normalizeUserValue(item);
        if (user) users.push(user);
      }
    } else {
      const user = normalizeUserValue(field);
      if (user) users.push(user);
    }
  }
  return users;
}

function parseMetadata(metadata?: ChangesetMeta): {
  pr?: number;
  commit?: string;
  users: string[];
} {
  if (!metadata) return { users: [] };

  const pr = parsePrNumber(metadata.pr ?? metadata.pull);
  const rawCommit =
    typeof metadata.commit === "string" ? metadata.commit.trim() : "";
  const commit = rawCommit || undefined;
  const users = collectMetadataUsers(metadata);

  return { pr, commit, users };
}

export function resolveOverrides(
  changeset: Pick<NewChangesetWithCommit, "summary" | "metadata">,
): ResolvedOverrides {
  let prFromSummary: number | undefined;
  let commitFromSummary: string | undefined;
  const usersFromSummary = new Set<string>();

  const summary = changeset.summary
    .replace(PULL_REQUEST_REGEX, (_, pr) => {
      const num = Number(pr);
      if (!Number.isNaN(num)) prFromSummary = num;
      return "";
    })
    .replace(COMMIT_REGEX, (_, commit) => {
      commitFromSummary = String(commit);
      return "";
    })
    .replaceAll(AUTHOR_REGEX, (_, user) => {
      usersFromSummary.add(String(user));
      return "";
    })
    .trim();

  const metadataOverrides = parseMetadata(changeset.metadata);

  return {
    pr: metadataOverrides.pr ?? prFromSummary,
    commit: metadataOverrides.commit ?? commitFromSummary,
    users: new Set<string>([...metadataOverrides.users, ...usersFromSummary]),
    summary,
  };
}
