import { isLanguage, runtimes, type ExecutionResult } from "@/lib/execution";

const defaultRunner = "https://emkc.org/api/v2/piston/execute";
const maxSourceLength = 100_000;

interface PistonStage {
  stdout?: string;
  stderr?: string;
  code?: number | null;
  signal?: string | null;
  message?: string | null;
  status?: string | null;
}

function failure(error: string, status: number) {
  return Response.json({ stdout: "", stderr: "", exitCode: null, error } satisfies ExecutionResult, { status });
}

export async function POST(request: Request) {
  const input: Record<string, unknown> | null = await request.json().catch(() => null);
  if (!input || !isLanguage(input.language) || typeof input.code !== "string"
    || !input.code.trim() || input.code.length > maxSourceLength
    || (input.stdin !== undefined && (typeof input.stdin !== "string" || input.stdin.length > maxSourceLength))) {
    return failure("Provide a supported language and nonempty code. Code and input may each contain up to 100,000 characters.", 400);
  }

  const { language, version, filename } = runtimes[input.language];
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = process.env.CODE_RUNNER_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await fetch(process.env.CODE_RUNNER_URL || defaultRunner, {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(20_000),
      redirect: "error",
      body: JSON.stringify({
        language,
        version,
        files: [{ name: filename, content: input.code }],
        stdin: input.stdin ?? "",
        compile_timeout: 10_000,
        run_timeout: 3_000,
      }),
    });

    if (!response.ok) {
      return failure(response.status === 401 || response.status === 403
        ? "The code runner requires access. Configure an authorized Piston endpoint."
        : `The code runner rejected the request (HTTP ${response.status}).`, 502);
    }

    const { compile, run }: { compile?: PistonStage; run?: PistonStage } = await response.json();
    const stage = run ?? compile;
    if (!stage) return failure("The code runner returned an invalid result.", 502);

    const stages = [compile, run];
    const error = stage.message || (stage.signal ? `Execution stopped (${stage.signal}).` : undefined)
      || (stage.status ? `Execution status: ${stage.status}.` : undefined);
    return Response.json({
      stdout: stages.map((item) => item?.stdout ?? "").filter(Boolean).join("\n"),
      stderr: stages.map((item) => item?.stderr ?? "").filter(Boolean).join("\n"),
      exitCode: typeof stage.code === "number" ? stage.code : null,
      ...(error ? { error } : {}),
    } satisfies ExecutionResult);
  } catch (error) {
    return failure(error instanceof Error && error.name === "TimeoutError"
      ? "The code runner timed out." : "Couldn’t reach the code runner.", 502);
  }
}
