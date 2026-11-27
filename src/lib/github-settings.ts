export const defaultRepo = "dsa-pattern-solutions";
export const repoNamePattern = /^(?!\.{1,2}$)[A-Za-z0-9._-]{1,100}$/;

export interface GitHubCommitResult {
  commitUrl: string;
  fileUrl: string;
  repoFullName: string;
}
