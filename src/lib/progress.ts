"use client";

import { useMemo } from "react";
import { getDifficultyCounts, getProblem, getProblems } from "./curriculum";
import { useLocalText } from "./use-local-text";

const storageKey = "dsa:solved";
type SolvedTimestamps = ReadonlyMap<string, string>;

function parseProgress(raw: string): Map<string, string> {
  const entries = new Map<string, string>();
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return entries;

    for (const [id, timestamp] of Object.entries(value)) {
      if (getProblem(id) && typeof timestamp === "string" && Number.isFinite(Date.parse(timestamp))) {
        entries.set(id, timestamp);
      }
    }
  } catch {
    // An unreadable record starts with empty progress.
  }
  return entries;
}

export function useProgress() {
  const [raw, save] = useLocalText(storageKey, "{}");
  const solvedAt = useMemo<SolvedTimestamps>(() => parseProgress(raw), [raw]);
  const solvedIds = useMemo<ReadonlySet<string>>(() => new Set(solvedAt.keys()), [solvedAt]);

  function updateSolved(id: string, solved?: boolean): boolean {
    if (!getProblem(id)) return false;

    try {
      const latest = parseProgress(window.localStorage.getItem(storageKey) ?? "{}");
      if (solved ?? !latest.has(id)) {
        if (!latest.has(id)) latest.set(id, new Date().toISOString());
      } else {
        latest.delete(id);
      }
      return save(JSON.stringify(Object.fromEntries(latest)));
    } catch {
      return false;
    }
  }

  return {
    solvedAt,
    solvedIds,
    toggleSolved: (id: string) => updateSolved(id),
    markSolved: (id: string) => updateSolved(id, true),
  };
}

export function getPatternProgress(patternId: string, solvedIds: ReadonlySet<string>) {
  const problems = getProblems(patternId);
  return { solved: problems.filter(({ id }) => solvedIds.has(id)).length, total: problems.length };
}

export function getOverallProgress(solvedIds: ReadonlySet<string>) {
  const problems = getProblems();
  const solvedProblems = problems.filter(({ id }) => solvedIds.has(id));
  return {
    solved: solvedProblems.length,
    total: problems.length,
    solvedByDifficulty: getDifficultyCounts(solvedProblems),
    totalByDifficulty: getDifficultyCounts(problems),
  };
}
