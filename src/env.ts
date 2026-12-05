import fs from "node:fs/promises";
import path from "node:path";
import util from "node:util";

const TRAILING_SLASH_REGEX = /\/+$/;

async function readEnvFile(): Promise<Record<string, string | undefined>> {
  const envFile = path.resolve(process.cwd(), ".env");
  let content: string | undefined;
  try {
    content = await fs.readFile(envFile, "utf-8");
  } catch {
    return {};
  }
  return util.parseEnv(content);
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
