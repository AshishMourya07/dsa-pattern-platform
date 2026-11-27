import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

export class GitHubError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export async function getGitHubToken(request: NextRequest) {
  const bearer = request.headers.get("authorization");
  if (bearer !== null) return bearer.match(/^Bearer ([^\s]+)$/i)?.[1];
  if (!process.env.NEXTAUTH_SECRET) return undefined;
  const session = await getToken({ req: request });
  return typeof session?.githubAccessToken === "string" ? session.githubAccessToken : undefined;
}

export async function githubRequest(token: string, path: string, method = "GET", body?: object) {
  return fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
}

export async function githubFailure(response: Response, action: string): Promise<never> {
  const details = await response.json().catch(() => null);
  const message = typeof details?.message === "string" ? details.message : `HTTP ${response.status}`;
  throw new GitHubError(response.status, `${action}: ${message}`);
}

export async function getGitHubLogin(token: string): Promise<string> {
  const response = await githubRequest(token, "/user");
  if (!response.ok) await githubFailure(response, "Couldn’t verify GitHub account");
  const user = await response.json();
  if (typeof user.login !== "string" || !/^[\w-]+$/.test(user.login)) {
    throw new GitHubError(502, "GitHub returned an invalid account.");
  }
  return user.login;
}

export function githubErrorResponse(error: unknown) {
  return error instanceof GitHubError
    ? Response.json({ error: error.message }, { status: error.status >= 400 && error.status < 500 ? error.status : 502 })
    : Response.json({ error: "Couldn’t reach GitHub. Try again." }, { status: 502 });
}
