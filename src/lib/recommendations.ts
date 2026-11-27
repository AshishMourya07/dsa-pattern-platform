import { getPattern, getPatterns, getProblems, type Pattern, type Problem, type ProblemFilters } from "./curriculum";

export interface CompatiblePattern {
  pattern: Pattern;
  sharedProblemCount: number;
}

interface RecommendationOptions extends ProblemFilters {
  includeCompatible?: boolean;
  excludeProblemId?: string;
}

const problems = getProblems();

export function getCompatiblePatterns(patternId: string): CompatiblePattern[] {
  if (!getPattern(patternId)) return [];
  const counts = new Map<string, number>();

  for (const { primaryPattern, secondaryPatterns } of problems) {
    const relatedIds = new Set([primaryPattern, ...secondaryPatterns]);
    if (!relatedIds.delete(patternId)) continue;

    for (const id of relatedIds) counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  return getPatterns()
    .flatMap((pattern) => {
      const sharedProblemCount = counts.get(pattern.id);
      return sharedProblemCount ? [{ pattern, sharedProblemCount }] : [];
    })
    .sort((a, b) => b.sharedProblemCount - a.sharedProblemCount || a.pattern.order - b.pattern.order);
}

export function getNextRecommendedProblem(
  patternId: string,
  solvedIds: ReadonlySet<string>,
  { includeCompatible = true, excludeProblemId, ...filters }: RecommendationOptions = {},
): Problem | undefined {
  function findNext(id: string) {
    return getProblems(id, filters)
      .sort((a, b) => a.orderInPattern - b.orderInPattern)
      .find((problem) => problem.id !== excludeProblemId && !solvedIds.has(problem.id));
  }

  const local = findNext(patternId);
  if (local || !includeCompatible) return local;

  for (const { pattern } of getCompatiblePatterns(patternId)) {
    const next = findNext(pattern.id);
    if (next) return next;
  }
}

export function getNextCurriculumProblem(solvedIds: ReadonlySet<string>, filters: ProblemFilters = {}) {
  for (const { id } of getPatterns()) {
    const next = getNextRecommendedProblem(id, solvedIds, { ...filters, includeCompatible: false });
    if (next) return next;
  }
}
