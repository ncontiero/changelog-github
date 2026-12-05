const ISSUE_REF_REGEX = /\[.*?\]\(.*?\)|\B#([1-9]\d*)\b/g;

export function linkifyIssueRefs(
  line: string,
  { serverUrl, repo }: { serverUrl: string; repo: string },
): string {
  return line.replaceAll(ISSUE_REF_REGEX, (match, issue?: string) =>
    issue ? `[#${issue}](${serverUrl}/${repo}/issues/${issue})` : match,
  );
}
