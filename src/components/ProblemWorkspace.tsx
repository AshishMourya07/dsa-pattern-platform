"use client";

import { ArrowLeft, ArrowUpRight, Layers3 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Pattern, Problem } from "@/lib/curriculum";
import type { Language } from "@/lib/execution";
import { GitHubSync } from "./GitHubSync";
import { CodeEditorPane, useCodeDraft } from "./CodeEditorPane";
import { CompatiblePatterns } from "./WorkspaceProgress";
import { YouTubeRevisionPanel } from "./YouTubeRevisionPanel";

interface Props {
  problem: Problem;
  pattern?: Pick<Pattern, "name" | "youtubeConceptVideos">;
  secondaryPatterns: readonly Pick<Pattern, "id" | "name">[];
}

export function ProblemWorkspace(props: Props) {
  return <Workspace key={props.problem.id} {...props} />;
}

function Workspace({ problem, pattern, secondaryPatterns }: Props) {
  const [language, setLanguage] = useState<Language>("python");
  const draft = useCodeDraft(problem.id, language);
  return (
    <main className="mx-auto w-[min(100%-2rem,88rem)] pb-12 pt-6 sm:pt-9">
      <Link href="/" className="inline-flex items-center gap-2 rounded text-sm font-medium text-accent hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> Pattern dashboard
      </Link>
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="min-w-0 space-y-5">
          <article className="pattern-card !min-h-0">
            {pattern && <p className="flex items-center gap-2 text-sm text-muted">
              <Layers3 size={16} aria-hidden="true" /> {pattern.name}
            </p>}
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">{problem.title}</h1>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className={`difficulty difficulty-${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>
              <span className="origin">{problem.platform}</span>
            </div>
            {problem.subPattern && <p className="mt-4 text-sm text-muted">
              Sub-pattern <span className="ml-1 text-white">{problem.subPattern}</span>
            </p>}
            {secondaryPatterns.length > 0 && (
              <nav aria-label="Related patterns" className="mt-4">
                <h2 className="mb-2 text-sm font-medium text-muted">Related patterns</h2>
                <ul className="flex flex-wrap gap-2">
                  {secondaryPatterns.map(({ id, name }) => (
                    <li key={id}>
                      <a href={`/#pattern-${id}`} className="origin hover:border-accent hover:text-white">{name}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <a href={problem.problemUrl} target="_blank" rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded text-sm font-medium text-accent hover:underline">
              Open on {problem.platform} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <GitHubSync problem={problem} language={language} code={draft.code} />
          </article>
          <CompatiblePatterns patternId={problem.primaryPattern} />
          <YouTubeRevisionPanel key={problem.id} problemId={problem.id}
            problemVideos={problem.youtubeRevision} conceptVideos={pattern?.youtubeConceptVideos ?? []} />
        </div>
        <CodeEditorPane language={language} setLanguage={setLanguage} {...draft} />
      </div>
    </main>
  );
}
