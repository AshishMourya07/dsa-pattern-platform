"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { difficulties, filterProblems, getPatterns, type CurriculumMetadata, type Difficulty } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { PatternCard } from "./PatternCard";
import { SummaryBar } from "./SummaryBar";

const statuses = ["All", "Unsolved", "Solved"] as const;
type Status = (typeof statuses)[number];

export function PatternBentoGrid({ metadata }: { metadata: CurriculumMetadata }) {
  const { solvedIds } = useProgress();
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty | "All">("All");
  const [source, setSource] = useState<"all" | "sheet">("all");
  const [status, setStatus] = useState<Status>("All");
  const filters = {
    difficulty: difficulty === "All" ? undefined : difficulty,
    source: source === "all" ? undefined : source,
  } as const;
  const search = query.trim().toLowerCase();

  const results = getPatterns().flatMap((pattern) => {
    const matchesPattern = pattern.name.toLowerCase().includes(search);
    const problems = filterProblems(pattern.problems, filters).filter((problem) =>
      (matchesPattern || problem.title.toLowerCase().includes(search))
      && (status === "All" || solvedIds.has(problem.id) === (status === "Solved")));
    return problems.length ? [{ pattern, problems }] : [];
  });

  return (
    <>
      <SummaryBar metadata={metadata} solvedIds={solvedIds} filters={filters} />
      <section aria-labelledby="pattern-heading" className="mt-10">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="pattern-heading" className="text-2xl font-semibold tracking-tight">Explore patterns</h2>
          <p aria-live="polite" className="text-sm text-muted">
            {results.length} {results.length === 1 ? "pattern" : "patterns"}
          </p>
        </div>
        <div className="filters mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
          <label className="filter-field">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Search patterns or problems</span>
            <input className="min-w-0 flex-1" type="search" placeholder="Search patterns or problems…"
              value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <label className="filter-field">
            <SlidersHorizontal size={16} aria-hidden="true" />
            <select aria-label="Difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty | "All")}>
              <option value="All">All difficulties</option>
              {difficulties.map((level) => <option key={level}>{level}</option>)}
            </select>
          </label>
          <label className="filter-field">
            <select aria-label="Curriculum source" value={source} onChange={(event) => setSource(event.target.value as "all" | "sheet")}>
              <option value="all">All Problems</option>
              <option value="sheet">Original Sheet Only</option>
            </select>
          </label>
          <label className="filter-field">
            <select aria-label="Solved status" value={status} onChange={(event) => setStatus(event.target.value as Status)}>
              {statuses.map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
        </div>
        {results.length ? (
          <div className="bento-grid grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map(({ pattern, problems }) => (
              <PatternCard key={pattern.id} pattern={pattern} problems={problems} solvedIds={solvedIds} filters={filters} />
            ))}
          </div>
        ) : (
          <div className="pattern-card flex flex-col items-center gap-3 text-center">
            <p className="text-muted">No problems match your filters.</p>
            <button className="cursor-pointer rounded text-sm font-medium text-accent hover:underline"
              onClick={() => { setQuery(""); setDifficulty("All"); setSource("all"); setStatus("All"); }}>
              Clear filters
            </button>
          </div>
        )}
      </section>
    </>
  );
}
