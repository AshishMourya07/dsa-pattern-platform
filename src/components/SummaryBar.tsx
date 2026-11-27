import Link from "next/link";
import { ArrowRight, Boxes, Code2, FileText, Sparkles } from "lucide-react";
import { difficulties, type CurriculumMetadata, type ProblemFilters } from "@/lib/curriculum";
import { getOverallProgress } from "@/lib/progress";
import { getNextCurriculumProblem } from "@/lib/recommendations";
import { SolvedProgress } from "./SolvedProgress";

interface Props {
  metadata: CurriculumMetadata;
  solvedIds: ReadonlySet<string>;
  filters: ProblemFilters;
}

export function SummaryBar({ metadata, solvedIds, filters }: Props) {
  const progress = getOverallProgress(solvedIds);
  const next = getNextCurriculumProblem(solvedIds, filters);
  const stats = [
    { label: "Total patterns", value: metadata.totalPatterns, Icon: Boxes },
    { label: "Total problems", value: metadata.totalProblems, Icon: Code2 },
    { label: "Original sheet", value: metadata.fromOriginalSheet, Icon: FileText },
    { label: "Recommended additions", value: metadata.recommendedAdditions, Icon: Sparkles },
  ];

  return (
    <section aria-label="Curriculum summary">
      <dl className="summary-grid grid grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, Icon }) => (
          <div key={label} className="stat flex items-center gap-3 sm:gap-4">
            <span className="stat-icon"><Icon size={20} aria-hidden="true" /></span>
            <div className="flex min-w-0 flex-col-reverse">
              <dt className="text-xs text-muted sm:text-sm">{label}</dt>
              <dd className="text-2xl font-semibold tracking-tight">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
      <div className="pattern-card mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-44 flex-1">
          <SolvedProgress label="Overall curriculum progress" solved={progress.solved} total={progress.total} />
          <ul aria-label="Solved by difficulty" className="mt-3 flex flex-wrap gap-2">
            {difficulties.map((difficulty) => (
              <li key={difficulty} className={`difficulty difficulty-${difficulty.toLowerCase()}`}>
                {difficulty} <strong>{progress.solvedByDifficulty[difficulty]} / {progress.totalByDifficulty[difficulty]}</strong>
              </li>
            ))}
          </ul>
        </div>
        {next ? (
          <Link href={`/problem/${next.id}`} className="workspace-button">
            Continue Next Recommended <ArrowRight size={16} aria-hidden="true" />
          </Link>
        ) : (
          <p className="text-sm text-muted">
            {progress.solved === progress.total ? "Curriculum complete" : "No unsolved problems match the selected difficulty and source."}
          </p>
        )}
      </div>
    </section>
  );
}
