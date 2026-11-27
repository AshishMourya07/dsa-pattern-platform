"use client";

import Editor from "@monaco-editor/react";
import { Code2, Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import type { ExecutionResult, Language } from "@/lib/execution";
import { useLocalText } from "@/lib/use-local-text";

const languages = {
  python: {
    label: "Python",
    template: "class Solution:\n    def solve(self):\n        # Implement your solution here.\n        pass\n\nif __name__ == \"__main__\":\n    Solution().solve()\n",
  },
  java: {
    label: "Java",
    template: "class Solution {\n    public void solve() {\n        // Implement your solution here.\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        new Solution().solve();\n    }\n}\n",
  },
  cpp: {
    label: "C++",
    template: "class Solution {\npublic:\n    void solve() {\n        // Implement your solution here.\n    }\n};\n\nint main() {\n    Solution{}.solve();\n    return 0;\n}\n",
  },
  javascript: {
    label: "JavaScript",
    template: "function solve() {\n    // Implement your solution here.\n}\n\nsolve();\n",
  },
} as const;

export function useCodeDraft(problemId: string, language: Language) {
  const { template } = languages[language];
  const [draft, saveDraft] = useLocalText(`dsa:code:${problemId}:${language}`, template);
  const [unsavedDrafts, setUnsavedDrafts] = useState<Partial<Record<Language, string>>>({});
  const unsavedDraft = unsavedDrafts[language];

  function updateCode(value: string) {
    const saved = saveDraft(value);
    setUnsavedDrafts((previous) => ({ ...previous, [language]: saved ? undefined : value }));
  }

  return { code: unsavedDraft ?? draft, updateCode, saved: unsavedDraft === undefined };
}

interface EditorProps {
  language: Language;
  code: string;
  saved: boolean;
  updateCode: (code: string) => void;
}

function LanguageEditor({ language, code, saved, updateCode }: EditorProps) {
  const { template } = languages[language];
  const [stdin, setStdin] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);

  async function runCode() {
    setRunning(true);
    setResult(null);
    try {
      const response = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, code, stdin }),
      });
      setResult(await response.json());
    } catch {
      setResult({ stdout: "", stderr: "", exitCode: null, error: "Couldn’t reach the execution API." });
    } finally {
      setRunning(false);
    }
  }

  return (
    <>
      <div className="h-[27rem] overflow-hidden rounded-lg border border-line lg:h-[min(62vh,44rem)]">
        <Editor
          language={language}
          theme="vs-dark"
          value={code}
          onChange={(value) => { if (value !== undefined) updateCode(value); }}
          loading={<p role="status" className="text-sm text-muted">Loading editor…</p>}
          options={{
            ariaLabel: `${languages[language].label} solution editor`,
            automaticLayout: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fontSize: 14,
            tabSize: 4,
            padding: { top: 14 },
            wordWrap: "on",
          }}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-xs text-muted">
          {saved ? "Drafts are saved in this browser." : "Changes couldn’t be saved in this browser."}
        </p>
        <button type="button" className="workspace-button" disabled={code === template} onClick={() => updateCode(template)}>
          <RotateCcw size={15} aria-hidden="true" /> Reset Template
        </button>
      </div>
      <details className="rounded-lg border border-line p-3">
        <summary className="cursor-pointer text-sm font-medium">Custom Input (stdin)</summary>
        <textarea aria-label="Custom Input (stdin)" className="workspace-input mt-3 block w-full resize-y font-mono"
          rows={3} value={stdin} onChange={(event) => setStdin(event.target.value)} />
      </details>
      <button type="button" className="workspace-button" disabled={running || !code.trim()} onClick={runCode}>
        <Play size={16} aria-hidden="true" /> {running ? "Running…" : "Run Code"}
      </button>
      <section aria-labelledby="console-heading" className="space-y-3 rounded-lg border border-line bg-[#0d111c] p-3">
        <h3 id="console-heading" className="text-sm font-semibold">Output Console</h3>
        <p role="status" className="text-xs text-muted">
          {running ? "Running code…" : result ? `${result.error ?? (result.exitCode === 0 ? "Completed" : "Execution failed")}${result.exitCode !== null ? ` · Exit code ${result.exitCode}` : ""}` : "Ready to run"}
        </p>
        {result && (["stdout", "stderr"] as const).map((stream) => (
          <div key={stream}>
            <h4 className="mb-1 text-xs text-muted">{stream}</h4>
            <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words text-sm">{result[stream] || "—"}</pre>
          </div>
        ))}
      </section>
    </>
  );
}

export function CodeEditorPane({ language, setLanguage, ...draft }: EditorProps & { setLanguage: (language: Language) => void }) {

  return (
    <section className="pattern-card !min-h-0 min-w-0 space-y-4" aria-labelledby="editor-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="editor-heading" className="flex items-center gap-2 text-lg font-semibold">
          <Code2 size={20} className="text-accent" aria-hidden="true" /> Code editor
        </h2>
        <select aria-label="Language" className="workspace-input cursor-pointer"
          value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
          {Object.entries(languages).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>
      <LanguageEditor key={language} language={language} {...draft} />
    </section>
  );
}
