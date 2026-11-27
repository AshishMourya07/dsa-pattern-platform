import { notFound } from "next/navigation";
import { ProblemWorkspace } from "@/components/ProblemWorkspace";
import { getPattern, getProblem, getProblems, getSecondaryPatterns } from "@/lib/curriculum";

export function generateStaticParams() {
  return getProblems().map(({ id }) => ({ id }));
}

export default async function ProblemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const problem = getProblem(id);
  if (!problem) notFound();

  const pattern = getPattern(problem.primaryPattern);
  return (
    <ProblemWorkspace
      problem={problem}
      pattern={pattern && { name: pattern.name, youtubeConceptVideos: pattern.youtubeConceptVideos }}
      secondaryPatterns={getSecondaryPatterns(id).map(({ id, name }) => ({ id, name }))}
    />
  );
}
