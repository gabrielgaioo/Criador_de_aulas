import { NextResponse } from "next/server";
import {
  runGeminiHealthCheck,
  type GeminiHealthCheckResult,
} from "@/infrastructure/ai/gemini-health-check";

export async function POST() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    const demoResult: GeminiHealthCheckResult = {
      ok: true,
      mode: "demo",
      latencyMs: 0,
      message: "GEMINI_API_KEY não configurada (Modo Demo · 0 tokens).",
    };
    return NextResponse.json(demoResult, { status: 200 });
  }

  const result = await runGeminiHealthCheck(apiKey, process.env.GEMINI_MODEL);
  return NextResponse.json(result, { status: 200 });
}
