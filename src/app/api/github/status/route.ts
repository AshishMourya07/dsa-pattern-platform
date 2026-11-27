import type { NextRequest } from "next/server";
import { githubOAuthConfigured } from "@/lib/auth";
import { getGitHubLogin, getGitHubToken, githubErrorResponse } from "@/lib/github";

export async function GET(request: NextRequest) {
  try {
    const token = await getGitHubToken(request);
    return Response.json({
      login: token ? await getGitHubLogin(token) : null,
      oauthConfigured: githubOAuthConfigured(),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return githubErrorResponse(error);
  }
}
