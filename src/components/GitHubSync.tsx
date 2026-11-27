"use client";

import { ArrowUpRight, Github, Upload, X } from "lucide-react";
import { signIn, signOut } from "next-auth/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Problem } from "@/lib/curriculum";
import type { Language } from "@/lib/execution";
import { defaultRepo, repoNamePattern, type GitHubCommitResult } from "@/lib/github-settings";
import { useLocalText } from "@/lib/use-local-text";
import { useProgress } from "@/lib/progress";
import { WorkspaceProgress } from "./WorkspaceProgress";

let verifiedPat = "";

type Account = { login: string | null; oauthConfigured: boolean };

function tokenHeaders(token: string): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function getAccount(token: string, signal?: AbortSignal): Promise<Account> {
  const response = await fetch("/api/github/status", { headers: tokenHeaders(token), signal });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Couldn’t verify GitHub account.");
  return result;
}

export function GitHubSync({ problem, language, code }: {
  problem: Problem;
  language: Language;
  code: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const submitting = useRef(false);
  const accountRequest = useRef(0);
  const [pat, setPat] = useState("");
  const [account, setAccount] = useState<Account | null>(null);
  const [repo, saveRepo] = useLocalText("dsa:github:repo", defaultRepo);
  const [auto, saveAuto] = useLocalText("dsa:github:auto", "false");
  const [repoInput, setRepoInput] = useState("");
  const [settingsError, setSettingsError] = useState("");
  const [checking, setChecking] = useState(false);
  const [pushing, setPushing] = useState(false);
  const [notice, setNotice] = useState<{ message: string; result?: GitHubCommitResult } | null>(null);
  const { markSolved } = useProgress();

  useEffect(() => {
    const controller = new AbortController();
    const id = ++accountRequest.current;
    getAccount(verifiedPat, controller.signal)
      .then((next) => { if (id === accountRequest.current) setAccount(next); })
      .catch(() => {
        if (!controller.signal.aborted && id === accountRequest.current) {
          setSettingsError("Couldn’t verify the current GitHub connection.");
        }
      });
    return () => controller.abort();
  }, []);

  async function connectPat(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = pat.trim();
    if (!token) return;
    const id = ++accountRequest.current;
    setChecking(true);
    setSettingsError("");
    try {
      const next = await getAccount(token);
      if (!next.login) throw new Error("GitHub returned no account for this token.");
      if (id !== accountRequest.current) return;
      verifiedPat = token;
      setAccount(next);
      setPat("");
    } catch (error) {
      setSettingsError(error instanceof Error ? error.message : "Couldn’t verify this token.");
    } finally {
      setChecking(false);
    }
  }

  async function disconnectPat() {
    verifiedPat = "";
    const id = ++accountRequest.current;
    setAccount(null);
    setChecking(true);
    setSettingsError("");
    try {
      const next = await getAccount("");
      if (id === accountRequest.current) setAccount(next);
    } catch {
      setSettingsError("Couldn’t check the GitHub OAuth connection.");
    } finally {
      setChecking(false);
    }
  }

  function saveRepository(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = repoInput.trim() || defaultRepo;
    if (!repoNamePattern.test(name)) {
      setSettingsError("Use 1–100 letters, numbers, dots, underscores, or hyphens for the repository name.");
      return;
    }
    setSettingsError(saveRepo(name) ? "" : "Couldn’t save the repository setting.");
    setRepoInput(name);
  }

  function openSettings() {
    setRepoInput(repo);
    dialog.current?.showModal();
  }

  async function push() {
    if (submitting.current) return;
    if (!account?.login) {
      setNotice({ message: "Connect GitHub to push your solution." });
      openSettings();
      return;
    }
    if (!code.trim()) {
      setNotice({ message: "Add solution code before pushing." });
      return;
    }

    submitting.current = true;
    setPushing(true);
    setNotice(null);
    try {
      const response = await fetch("/api/github/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...tokenHeaders(verifiedPat) },
        body: JSON.stringify({
          problemId: problem.id,
          title: problem.title,
          difficulty: problem.difficulty,
          primaryPattern: problem.primaryPattern,
          platform: problem.platform,
          problemUrl: problem.problemUrl,
          language,
          code,
          repoName: repo,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Couldn’t push your solution.");
      setNotice({ message: `Pushed to ${result.repoFullName}.`, result });
    } catch (error) {
      setNotice({ message: error instanceof Error ? error.message : "Couldn’t push your solution." });
    } finally {
      submitting.current = false;
      setPushing(false);
    }
  }

  return (
    <div className="mt-5 space-y-3">
      <button type="button" className="origin cursor-pointer hover:border-accent" onClick={openSettings}>
        <Github size={14} aria-hidden="true" /> GitHub Sync · {account?.login ?? "Disconnected"}
      </button>
      <WorkspaceProgress problemId={problem.id} patternId={problem.primaryPattern}
        onSolved={() => { if (auto === "true") void push(); }} />
      <button type="button" className="workspace-button" disabled={pushing || !code.trim()} onClick={() => {
        if (markSolved(problem.id)) void push();
        else setNotice({ message: "Couldn’t save solved progress in this browser." });
      }}>
        <Upload size={15} aria-hidden="true" /> {pushing ? "Pushing…" : "Submit & Push to GitHub"}
      </button>
      {notice && <div role="status" className="rounded-lg border border-line p-3 text-sm text-muted">
        {notice.message}
        {notice.result && <a className="ml-2 inline-flex items-center gap-1 text-accent underline"
          href={notice.result.fileUrl} target="_blank" rel="noopener noreferrer">
          View solution on GitHub <ArrowUpRight size={14} aria-hidden="true" />
        </a>}
      </div>}
      <dialog ref={dialog} aria-labelledby="github-settings-title"
        onClose={() => setPat("")}
        className="fixed inset-0 m-auto max-h-[85vh] w-[min(30rem,calc(100%-2rem))] overflow-y-auto rounded-xl border border-line bg-[#151c2d] p-5 text-white backdrop:bg-black/70">
        <div className="flex items-center justify-between gap-3">
          <h2 id="github-settings-title" className="text-lg font-semibold">GitHub Sync Settings</h2>
          <button type="button" aria-label="Close GitHub settings" className="workspace-button" onClick={() => dialog.current?.close()}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-3 text-sm text-muted">{account?.login ? `Connected as ${account.login}` : "No GitHub account connected"}</p>
        {account?.oauthConfigured && (
          <button type="button" className="workspace-button mt-3" disabled={checking || pushing} onClick={() => {
            if (account.login && !verifiedPat) void signOut();
            else void signIn("github");
          }}>
            {account.login && !verifiedPat ? "Sign out of GitHub OAuth" : "Sign in with GitHub"}
          </button>
        )}
        <form onSubmit={connectPat} className="mt-4 space-y-2">
          <label htmlFor="github-pat" className="text-sm font-medium">Personal Access Token</label>
          <input id="github-pat" type="password" autoComplete="off" value={pat} onChange={(event) => setPat(event.target.value)}
            className="workspace-input block w-full" />
          <p className="text-xs text-muted">The token stays in memory until you reload or close this page.</p>
          <div className="flex flex-wrap gap-2">
            <button className="workspace-button" disabled={checking || pushing || !pat.trim()} type="submit">
              {checking ? "Checking…" : "Connect token"}
            </button>
            {account?.login && verifiedPat && (
              <button className="workspace-button" type="button" disabled={checking || pushing} onClick={disconnectPat}>Disconnect token</button>
            )}
          </div>
        </form>
        <form onSubmit={saveRepository} className="mt-4 space-y-2">
          <label htmlFor="github-repo" className="text-sm font-medium">Target repository</label>
          <div className="flex flex-wrap gap-2">
            <input id="github-repo" className="workspace-input min-w-32 flex-1" value={repoInput}
              placeholder={defaultRepo} onChange={(event) => setRepoInput(event.target.value)} />
            <button className="workspace-button" type="submit">Save repository</button>
          </div>
          <p className="text-xs text-muted">Current target: {repo}</p>
        </form>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={auto === "true"} onChange={(event) =>
            setSettingsError(saveAuto(String(event.target.checked)) ? "" : "Couldn’t save the auto-commit preference.")} />
          Auto-commit on Solve
        </label>
        {settingsError && <p role="status" className="mt-3 text-sm text-rose-300">{settingsError}</p>}
      </dialog>
    </div>
  );
}
