export const runtimes = {
  python: { language: "python", version: "3.10.0", filename: "main.py", extension: "py" },
  java: { language: "java", version: "15.0.2", filename: "Main.java", extension: "java" },
  cpp: { language: "c++", version: "10.2.0", filename: "main.cpp", extension: "cpp" },
  javascript: { language: "javascript", version: "18.15.0", filename: "main.js", extension: "js" },
} as const;

export type Language = keyof typeof runtimes;

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && Object.hasOwn(runtimes, value);
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  error?: string;
}
