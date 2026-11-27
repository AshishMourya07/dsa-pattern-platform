import { Layers3 } from "lucide-react";
import { PatternBentoGrid } from "@/components/PatternBentoGrid";
import { curriculumMetadata } from "@/lib/curriculum";

export default function Home() {
  return (
    <>
      <header className="border-b border-line">
        <div className="shell flex h-16 items-center gap-3">
          <span className="brand-icon"><Layers3 size={19} aria-hidden="true" /></span>
          <span className="text-sm font-semibold tracking-wide">DSA Patterns</span>
        </div>
      </header>
      <main className="shell pb-16 pt-10 sm:pt-14">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Pattern dashboard</h1>
        <p className="mb-8 mt-3 max-w-xl text-base leading-relaxed text-muted">
          Browse the curriculum by technique and find your next practice problem.
        </p>
        <PatternBentoGrid metadata={curriculumMetadata} />
      </main>
    </>
  );
}
