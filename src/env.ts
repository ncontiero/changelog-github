import fs from "node:fs/promises";
import path from "node:path";

const TRAILING_SLASH_REGEX = /\/+$/;
const EXPORT_PREFIX_REGEX = /^export\s+/;
const ENV_KEY_REGEX = /^[\w.-]+$/;
const SURROUNDING_QUOTES_REGEX = /^(['"])(.*)\1$/;

function parseEnvContent(content: string): Record<string, string | undefined> {
  const result: Record<string, string | undefined> = {};
  for (const rawLine of content.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim().replace(EXPORT_PREFIX_REGEX, "");
    if (!ENV_KEY_REGEX.test(key)) continue;
    const rawValue = line.slice(eqIndex + 1).trim();
    const unquoted = SURROUNDING_QUOTES_REGEX.exec(rawValue)?.[2] ?? rawValue;
    result[key] = unquoted;
  }
  return result;
}

async function readEnvFile(): Promise<Record<string, string | undefined>> {
  const envFile = path.resolve(process.cwd(), ".env");
  let content: string | undefined;
  try {
    content = await fs.readFile(envFile, "utf-8");
  } catch {
    return {};
  }
  return parseEnvContent(content);
}

let cachedEnv: ReturnType<typeof readEnvFile> | undefined;
async function readEnvFileCached() {
  cachedEnv ??= readEnvFile();
  return cachedEnv;
}

export async function readEnv() {
  const fileEnv = await readEnvFileCached();
  const GITHUB_SERVER_URL = (
    process.env.GITHUB_SERVER_URL ||
    fileEnv.GITHUB_SERVER_URL ||
    "https://github.com"
  ).replace(TRAILING_SLASH_REGEX, "");
  const GITHUB_REPOSITORY =
    process.env.GITHUB_REPOSITORY || fileEnv.GITHUB_REPOSITORY;

  return { GITHUB_SERVER_URL, GITHUB_REPOSITORY };
}

export async function getRepo(
  options?: null | Record<string, unknown>,
): Promise<string> {
  let repo: string | undefined;
  if (options && "repo" in options) {
    repo =
      typeof options.repo === "string" && options.repo
        ? options.repo
        : undefined;
  } else {
    repo = (await readEnv()).GITHUB_REPOSITORY;
  }

  if (!repo) {
    throw new Error(
      'Please provide a repo to this changelog generator like this:\n"changelog": ["@ncontiero/changelog-github", { "repo": "org/repo" }]\nor set the GITHUB_REPOSITORY environment variable.',
    );
  }
  return repo;
}
