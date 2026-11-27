"use client";

import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { getPatternProgress, useProgress } from "@/lib/progress";
import { getCompatiblePatterns, getNextRecommendedProblem } from "@/lib/recommendations";

interface Props {
  problemId: string;
  patternId: string;
  onSolved?: () => void;
}

export function WorkspaceProgress({ problemId, patternId, onSolved }: Props) {
  const { solvedIds, toggleSolved } = useProgress();
  const [saveError, setSaveError] = useState(false);
  const isSolved = solvedIds.has(problemId);
  const { solved, total } = getPatternProgress(patternId, solvedIds);
  const complete = solved === total;
  const next = getNextRecommendedProblem(patternId, solvedIds, {
    excludeProblemId: problemId,
    includeCompatible: complete,
  });

  return (
    <div className="mt-5 space-y-3 border-t border-line pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" aria-pressed={isSolved} className="workspace-button"
          onClick={() => {
            const saved = toggleSolved(problemId);
            setSaveError(!saved);
            if (saved && !isSolved) onSolved?.();
          }}>
          {isSolved ? <>Solved <Check size={16} aria-hidden="true" /></> : "Mark as Solved"}
        </button>
        {next && (
          <Link href={`/problem/${next.id}`} className="workspace-button">
            Next Recommended Problem <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
      {complete && <p className="text-sm text-muted">
        {next ? "Pattern complete. Continue in a compatible pattern below." : "Pattern complete. No unsolved compatible problems remain."}
      </p>}
      {!complete && !next && <p className="text-sm text-muted">This is the last unsolved problem in this pattern.</p>}
      {saveError && <p role="status" className="text-sm text-muted">Progress couldn’t be saved in this browser.</p>}
    </div>
  );
}

export function CompatiblePatterns({ patternId }: { patternId: string }) {
  const { solvedIds } = useProgress();
  const compatible = getCompatiblePatterns(patternId);

  return (
    <section className="pattern-card !min-h-0" aria-labelledby="compatible-heading">
      <h2 id="compatible-heading" className="text-lg font-semibold">Compatible Patterns</h2>
      {compatible.length ? (
        <ul className="mt-2 divide-y divide-line">
          {compatible.map(({ pattern, sharedProblemCount }) => {
            const next = getNextRecommendedProblem(pattern.id, solvedIds, { includeCompatible: false });
            const href = next ? `/problem/${next.id}` : `/#pattern-${pattern.id}`;
            const className = "flex items-center justify-between gap-3 rounded py-2.5 text-sm hover:text-accent";
            const content = (
              <>
                <span>{pattern.name}</span>
                <span className="flex shrink-0 items-center gap-2 text-xs text-muted">
                  {sharedProblemCount} shared <ArrowRight size={14} aria-hidden="true" />
                </span>
              </>
            );
            return (
              <li key={pattern.id}>
                {next ? <Link href={href} className={className}>{content}</Link> : <a href={href} className={className}>{content}</a>}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">No compatible patterns are listed for this pattern.</p>
      )}
    </section>
  );
}
