import seed from "../../data/dsa_platform_seed.json";

export const difficulties = ["Easy", "Medium", "Hard"] as const;
export type Difficulty = (typeof difficulties)[number];
export type DifficultyCounts = Record<Difficulty, number>;
export type CurriculumSource = "sheet" | "recommended_addition";
export type Platform = "LeetCode" | "GeeksforGeeks" | "Other";

export interface RevisionVideo {
  creator: string;
  url: string;
}

export interface Problem {
  id: string;
  title: string;
  difficulty: Difficulty;
  platform: Platform;
  problemUrl: string;
  source: CurriculumSource;
  subPattern: string | null;
  secondaryPatterns: readonly string[];
  youtubeRevision: readonly RevisionVideo[];
  notes?: string;
  orderInPattern: number;
  primaryPattern: string;
}

export interface Pattern {
  id: string;
  order: number;
  name: string;
  origin: CurriculumSource;
  description: string;
  youtubeConceptVideos: readonly RevisionVideo[];
  problems: readonly Problem[];
}

export interface CurriculumMetadata {
  totalPatterns: number;
  totalProblems: number;
  fromOriginalSheet: number;
  recommendedAdditions: number;
  difficultyBreakdown: DifficultyCounts;
}

interface Curriculum {
  schemaVersion: string;
  metadata: CurriculumMetadata;
  patterns: readonly Pattern[];
}

export interface ProblemFilters {
  difficulty?: Difficulty;
  source?: CurriculumSource;
}

const curriculum = seed as Curriculum;
const patterns = [...curriculum.patterns].sort((a, b) => a.order - b.order);
const problems = patterns.flatMap((pattern) => pattern.problems);
const patternsById = new Map(patterns.map((pattern) => [pattern.id, pattern]));
const problemsById = new Map(problems.map((problem) => [problem.id, problem]));

export const curriculumMetadata = curriculum.metadata;

export function getPatterns(): readonly Pattern[] {
  return patterns;
}

export function getPattern(id: string): Pattern | undefined {
  return patternsById.get(id);
}

export function getProblem(id: string): Problem | undefined {
  return problemsById.get(id);
}

export function filterProblems(list: readonly Problem[], { difficulty, source }: ProblemFilters = {}): Problem[] {
  return list.filter((problem) =>
    (!difficulty || problem.difficulty === difficulty) && (!source || problem.source === source));
}

export function getProblems(patternId?: string, filters?: ProblemFilters): Problem[] {
  return filterProblems(patternId === undefined ? problems : getPattern(patternId)?.problems ?? [], filters);
}

export function getDifficultyCounts(list: readonly Problem[] = problems): DifficultyCounts {
  const counts = { Easy: 0, Medium: 0, Hard: 0 };
  for (const problem of list) counts[problem.difficulty]++;
  return counts;
}

export function getSecondaryPatterns(problemId: string): Pattern[] {
  const secondaryIds = getProblem(problemId)?.secondaryPatterns ?? [];
  return patterns.filter((pattern) => secondaryIds.includes(pattern.id));
}

export function getCompatiblePatterns(patternId: string): Pattern[] {
  const compatibleIds = new Set<string>();

  for (const problem of problems) {
    if (problem.primaryPattern === patternId) {
      for (const id of problem.secondaryPatterns) compatibleIds.add(id);
    }
    if (problem.secondaryPatterns.includes(patternId)) {
      compatibleIds.add(problem.primaryPattern);
      for (const id of problem.secondaryPatterns) compatibleIds.add(id);
    }
  }

  compatibleIds.delete(patternId);
  return patterns.filter((pattern) => compatibleIds.has(pattern.id));
}
