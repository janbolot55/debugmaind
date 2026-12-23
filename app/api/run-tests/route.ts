import { NextRequest, NextResponse } from "next/server";
import type { TestCase } from "@/lib/types";

interface RunTestsBody {
  code: string;
  language: string;
  test_cases: TestCase[];
}

// Безопасная песочница для JavaScript через Function constructor
// Реальный продакшн должен использовать изолированную среду (Workers / Sandbox)
function runJavaScript(code: string, testCases: TestCase[]): { passed: boolean; output: string } {
  const results: string[] = [];
  let allPassed = true;

  for (const tc of testCases) {
    try {
      // Оборачиваем код в функцию-обёртку и перехватываем console.log
      const logs: string[] = [];
      const mockConsole = { log: (...args: unknown[]) => logs.push(args.map(String).join(" ")) };

      // eslint-disable-next-line no-new-func
      const fn = new Function("console", `${code}\n//# sourceURL=sandbox.js`);
      fn(mockConsole);

      const actual = logs.join("\n") || "undefined";
      const expected = tc.expected_output;
      const passed = actual.trim() === expected.trim();

      if (!passed) allPassed = false;

      results.push(
        `${passed ? "✓" : "✗"} Test: input=${tc.input} | expected=${expected} | got=${actual}`
      );
    } catch (err) {
      allPassed = false;
      results.push(`✗ Runtime error: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return {
    passed: allPassed,
    output: results.join("\n"),
  };
}

export async function POST(req: NextRequest) {
  try {
    const { code, language, test_cases }: RunTestsBody = await req.json();

    if (language !== "javascript") {
      return NextResponse.json({
        passed: false,
        output: `Language "${language}" is not supported in sandbox yet.`,
      });
    }

    const result = runJavaScript(code, test_cases);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        passed: false,
        output: `Server error: ${err instanceof Error ? err.message : "unknown"}`,
      },
      { status: 500 }
    );
  }
}
