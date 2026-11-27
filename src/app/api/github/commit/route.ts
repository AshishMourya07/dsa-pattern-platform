import type { NextRequest } from "next/server";
import { getProblem } from "@/lib/curriculum";
import { isLanguage, runtimes } from "@/lib/execution";
import { getGitHubLogin, getGitHubToken, githubErrorResponse, githubFailure, githubRequest } from "@/lib/github";
import { defaultRepo, repoNamePattern, type GitHubCommitResult } from "@/lib/github-settings";

async function ensureRepo(token: string, owner: string, name: string) {
  const path = `/repos/${owner}/${name}`;
  const existing = await githubRequest(token, path);
  if (existing.ok) return path;
  if (existing.status !== 404) await githubFailure(existing, "Couldn’t check the repository");

  const created = await githubRequest(token, "/user/repos", "POST", { name, auto_init: true, private: true });
  if (created.ok) return path;
  if (created.status === 422 && (await githubRequest(token, path)).ok) return path;
  return githubFailure(created, "Couldn’t create the repository");
}

async function writeFile(token: string, repo: string, path: string, text: string, message: string) {
  const endpoint = `${repo}/contents/${path.split("/").map(encodeURIComponent).join("/")}`;
  const content = Buffer.from(text, "utf8").toString("base64");

  for (let attempt = 0; ; attempt++) {
    const existing = await githubRequest(token, endpoint);
    if (!existing.ok && existing.status !== 404) await githubFailure(existing, "Couldn’t inspect the existing file");
    const sha = existing.ok ? (await existing.json()).sha : undefined;
    const response = await githubRequest(token, endpoint, "PUT", { message, content, ...(sha ? { sha } : {}) });
    if (response.ok) return response.json();
    if (attempt < 2 && (response.status === 409 || response.status === 422)) continue;
    await githubFailure(response, "Couldn’t commit the file");
  }
}

export async function POST(request: NextRequest) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return Response.json({ error: "Send an application/json request." }, { status: 415 });
  }
  const input: Record<string, unknown> | null = await request.json().catch(() => null);
  const problem = typeof input?.problemId === "string" ? getProblem(input.problemId) : undefined;
  const repoName = input?.repoName ?? defaultRepo;
  if (!input || !problem || !isLanguage(input.language) || typeof input.code !== "string" || !input.code.trim()
    || input.code.length > 100_000 || typeof repoName !== "string" || !repoNamePattern.test(repoName)
    || input.title !== problem.title || input.difficulty !== problem.difficulty
    || input.primaryPattern !== problem.primaryPattern || input.platform !== problem.platform
    || input.problemUrl !== problem.problemUrl) {
    return Response.json({ error: "Provide valid curriculum metadata, source code, and a GitHub repository name." }, { status: 400 });
  }

  try {
    const token = await getGitHubToken(request);
    if (!token) return Response.json({ error: "Connect GitHub before pushing a solution." }, { status: 401 });

    const owner = await getGitHubLogin(token);
    const repo = await ensureRepo(token, owner, repoName);
    const { id, title, difficulty, primaryPattern, platform, problemUrl } = problem;
    const directory = `DSA-Practice/${primaryPattern}/${difficulty}/${id}`;
    const message = `feat(${primaryPattern}): solve ${title} [${difficulty}]`;
    const readme = `# ${title}\n\n- Problem: [${platform}](${problemUrl})\n- Difficulty: ${difficulty}\n- Pattern: ${primaryPattern}\n`;
    await writeFile(token, repo, `${directory}/README.md`, readme, message);
    const result = await writeFile(token, repo, `${directory}/solution.${runtimes[input.language].extension}`, input.code, message);
    return Response.json({
      commitUrl: result.commit.html_url,
      fileUrl: result.content.html_url,
      repoFullName: `${owner}/${repoName}`,
    } satisfies GitHubCommitResult);
  } catch (error) {
    return githubErrorResponse(error);
  }
}
