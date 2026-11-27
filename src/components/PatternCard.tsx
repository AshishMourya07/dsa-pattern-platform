import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, ChevronDown } from "lucide-react";
import { difficulties, getDifficultyCounts, type Pattern, type Problem, type ProblemFilters } from "@/lib/curriculum";

import { getPatternProgress } from "@/lib/progress";
import { getNextRecommendedProblem } from "@/lib/recommendations";
import { SolvedProgress } from "./SolvedProgress";

interface Props {
  pattern: Pattern;
  problems: Problem[];
  solvedIds: ReadonlySet<string>;
  filters: ProblemFilters;
}

export function PatternCard({ pattern, problems, solvedIds, filters }: Props) {
  const counts = getDifficultyCounts(problems);
  const { solved, total } = getPatternProgress(pattern.id, solvedIds);
  const next = getNextRecommendedProblem(pattern.id, solvedIds, filters);

  return (
    <article id={`pattern-${pattern.id}`} className="pattern-card flex min-w-0 flex-col">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="pattern-order" aria-label={`Pattern ${pattern.order}`}>
          {String(pattern.order).padStart(2, "0")}
        </span>
        <span className={`origin ${pattern.origin === "sheet" ? "" : "origin-added"}`}>
          {pattern.origin === "sheet" ? "Original sheet" : "Recommended"}
        </span>
      </div>
      <h3 className="text-xl font-semibold leading-tight tracking-tight">{pattern.name}</h3>
      <p className="mt-2 grow text-sm leading-relaxed text-muted">{pattern.description}</p>
      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Difficulty breakdown">
        {difficulties.map((difficulty) => (
          <li key={difficulty} className={`difficulty difficulty-${difficulty.toLowerCase()}`}>
            {difficulty} <strong>{counts[difficulty]}</strong>
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <SolvedProgress label={`${pattern.name} progress`} solved={solved} total={total} />
      </div>
      <div className="mt-3">
        {next ? (
          <Link href={`/problem/${next.id}`} className="workspace-button">
            Auto-Recommend Next <ArrowRight size={15} aria-hidden="true" />
          </Link>
        ) : (
          <button type="button" className="workspace-button" disabled>Auto-Recommend Next</button>
        )}
      </div>
      <details className="group mt-4 border-t border-line pt-3">
        <summary className="flex cursor-pointer list-none items-center justify-between rounded text-sm font-medium hover:text-accent">
          <span>{problems.length} {problems.length === 1 ? "problem" : "problems"}</span>
          <ChevronDown size={17} aria-hidden="true" className="text-muted transition-transform group-open:rotate-180" />
        </summary>
        <ul className="mt-3 max-h-72 divide-y divide-line overflow-y-auto">
          {problems.map((problem) => (
            <li key={problem.id}>
              <Link className="flex items-center justify-between gap-3 rounded px-1 py-2.5 text-sm hover:text-accent"
                href={`/problem/${problem.id}`}>
                <span>{problem.title}</span>
                <span className="flex shrink-0 items-center gap-2 text-muted">
                  {solvedIds.has(problem.id) && <span className="inline-flex text-accent">
                    <Check size={15} aria-hidden="true" /><span className="sr-only">Solved</span>
                  </span>}
                  {problem.difficulty} <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </article>
  );
}
