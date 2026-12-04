import { GoogleGenAI } from "@google/genai";
import { resolveGeminiModelCandidates } from "./enem-prompt";
import {
  getErrorStatus,
  isFallbackEligibleModelError,
} from "./gemini-lesson-provider";

const HEALTH_CHECK_PROMPT = "Responda apenas: OK";

export interface GeminiHealthCheckResult {
  ok: boolean;
  mode: "gemini" | "demo";
  model?: string;
  latencyMs: number;
  reply?: string;
  usage?: {
    promptTokens: number;
    outputTokens: number;
    totalTokens: number;
  };
  error?: string;
  status?: number;
  message?: string;
}

function shouldFallback(err: unknown): boolean {
  const status = getErrorStatus(err);
  if (status !== undefined) {
    return status === 404 || status === 503;
  }
  return isFallbackEligibleModelError(err);
}

/**
 * Executa ping diagnóstico mínimo contra o Gemini Flash com fallback restrito
 * a indisponibilidade de modelo (404/503).
 */
export async function runGeminiHealthCheck(
  apiKey: string,
  preferredModel?: string
): Promise<GeminiHealthCheckResult> {
  const startedAt = Date.now();
  const candidates = resolveGeminiModelCandidates(preferredModel);

  let ai: GoogleGenAI;
  try {
    ai = new GoogleGenAI({ apiKey });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Falha ao inicializar cliente do Gemini.";
    return {
      ok: false,
      mode: "gemini",
      model: candidates[0],
      latencyMs: Date.now() - startedAt,
      status: getErrorStatus(err),
      error: message,
      message,
    };
  }

  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    const hasNext = i < candidates.length - 1;

    try {
      const response = await ai.models.generateContent({
        model,
        contents: HEALTH_CHECK_PROMPT,
        config: {
          maxOutputTokens: 8,
          temperature: 0,
        },
      });

      const usageMetadata = response.usageMetadata;
      return {
        ok: true,
        mode: "gemini",
        model,
        latencyMs: Date.now() - startedAt,
        reply: response.text?.trim() ?? "",
        usage: {
          promptTokens: usageMetadata?.promptTokenCount ?? 0,
          outputTokens: usageMetadata?.candidatesTokenCount ?? 0,
          totalTokens: usageMetadata?.totalTokenCount ?? 0,
        },
      };
    } catch (err) {
      if (hasNext && shouldFallback(err)) {
        continue;
      }

      const status = getErrorStatus(err);
      const message =
        err instanceof Error ? err.message : "Falha ao consultar a API do Gemini.";

      return {
        ok: false,
        mode: "gemini",
        model,
        latencyMs: Date.now() - startedAt,
        status,
        error: message,
        message,
      };
    }
  }

  const fallbackMessage = "Nenhum modelo Gemini candidato pôde responder.";
  return {
    ok: false,
    mode: "gemini",
    model: candidates[candidates.length - 1],
    latencyMs: Date.now() - startedAt,
    error: fallbackMessage,
    message: fallbackMessage,
  };
}
