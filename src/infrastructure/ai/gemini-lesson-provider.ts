import { ApiError, GoogleGenAI, type Schema } from "@google/genai";
import type {
  LessonGenerationOutcome,
  LessonGeneratorPort,
} from "@/application/ports/ai-providers";
import {
  auditPlanoPedagogico,
  hasCriticalPedagogyError,
} from "@/domain/enem/pedagogy-audit";
import type { EnemPlanoRedacao } from "@/domain/enem/types";
import { parseAiPlanoPayload } from "@/domain/enem/validation";
import {
  buildLessonUserPrompt,
  buildPedagogyCorrectionPrompt,
  ENEM_LESSON_RESPONSE_SCHEMA,
  ENEM_LESSON_SYSTEM_PROMPT,
  resolveGeminiModelCandidates,
} from "./enem-prompt";

export interface GeminiTextInvokerParams {
  model: string;
  systemInstruction: string;
  contents: string;
  responseSchema: Schema;
  temperature: number;
}

export type GeminiTextInvoker = (
  params: GeminiTextInvokerParams
) => Promise<string | undefined>;

export interface GeminiLessonProviderOptions {
  model?: string;
  invoke?: GeminiTextInvoker;
}

const GEMINI_REQUEST_TIMEOUT_MS = 45_000;

export function createSdkTextInvoker(apiKey: string): GeminiTextInvoker {
  const ai = new GoogleGenAI({ apiKey });
  return async ({ model, systemInstruction, contents, responseSchema, temperature }) => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(
          new Error(
            `Tempo limite excedido ao consultar a API do Gemini (${GEMINI_REQUEST_TIMEOUT_MS} ms).`
          )
        );
      }, GEMINI_REQUEST_TIMEOUT_MS);
    });

    try {
      const response = await Promise.race([
        ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema,
            temperature,
            maxOutputTokens: 8192,
          },
        }),
        timeoutPromise,
      ]);
      return response.text;
    } finally {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
    }
  };
}

export function stripJsonFences(rawText: string): string {
  return rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

function getErrorStatus(err: unknown): number | undefined {
  if (err instanceof ApiError) return err.status;
  if (typeof err === "object" && err !== null && "status" in err) {
    const status = (err as { status?: unknown }).status;
    if (typeof status === "number") return status;
  }
  return undefined;
}

function isRateLimitError(err: unknown): boolean {
  if (getErrorStatus(err) === 429) {
    return true;
  }
  if (err instanceof Error) {
    return /\b429\b|RESOURCE_EXHAUSTED|quota/i.test(err.message);
  }
  return false;
}

function isOverloadedError(err: unknown): boolean {
  if (getErrorStatus(err) === 503) {
    return true;
  }
  if (err instanceof Error) {
    return /\b503\b|UNAVAILABLE|high demand/i.test(err.message);
  }
  return false;
}

function isModelNotFoundError(err: unknown): boolean {
  if (getErrorStatus(err) === 404) {
    return true;
  }
  if (err instanceof Error) {
    return /\b404\b|NOT_FOUND/i.test(err.message);
  }
  return false;
}

export function isFallbackEligibleModelError(err: unknown): boolean {
  return isOverloadedError(err) || isModelNotFoundError(err);
}

async function invokeModelCandidates(
  invoke: GeminiTextInvoker,
  candidates: string[],
  paramsWithoutModel: Omit<GeminiTextInvokerParams, "model">
): Promise<
  | { ok: true; rawText: string; usedModel: string }
  | { ok: false; outcome: LessonGenerationOutcome }
> {
  let sawOverloaded = false;

  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    const hasNext = i < candidates.length - 1;

    try {
      const rawText = await invoke({ ...paramsWithoutModel, model });
      if (!rawText || rawText.trim().length === 0) {
        return {
          ok: false,
          outcome: {
            ok: false,
            error: "A IA retornou uma resposta vazia. Tente novamente.",
            status: 502,
          },
        };
      }
      return { ok: true, rawText: stripJsonFences(rawText), usedModel: model };
    } catch (err) {
      if (isRateLimitError(err)) {
        return {
          ok: false,
          outcome: {
            ok: false,
            error:
              "Limite temporário ou diário da API gratuita do Gemini atingido. Aguarde alguns instantes ou tente novamente mais tarde.",
            status: 429,
          },
        };
      }

      if (isFallbackEligibleModelError(err)) {
        if (isOverloadedError(err)) {
          sawOverloaded = true;
        }
        if (hasNext) {
          console.warn(
            `[gemini-lesson-provider] modelo ${model} indisponível, tentando fallback ${candidates[i + 1]}`
          );
          continue;
        }
        if (sawOverloaded) {
          return {
            ok: false,
            outcome: {
              ok: false,
              error:
                "Os servidores do Gemini estão temporariamente congestionados (503). Tente novamente em alguns segundos.",
              status: 503,
            },
          };
        }
      }

      console.error(
        "[gemini-lesson-provider] falha na chamada:",
        err instanceof Error ? err.message : err
      );
      return {
        ok: false,
        outcome: {
          ok: false,
          error: "Falha ao consultar a API do Gemini. Verifique sua chave ou tente novamente.",
          status: 502,
        },
      };
    }
  }

  return {
    ok: false,
    outcome: {
      ok: false,
      error: "Falha ao consultar a API do Gemini. Verifique sua chave ou tente novamente.",
      status: 502,
    },
  };
}

function parseValidatedPlano(
  rawText: string,
  tema: string
): { ok: true; plano: EnemPlanoRedacao } | { ok: false; outcome: LessonGenerationOutcome } {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      outcome: {
        ok: false,
        error: "A IA retornou um formato inválido. Tente gerar novamente.",
        status: 502,
      },
    };
  }

  const validated = parseAiPlanoPayload(parsedJson, tema);
  if (!validated.ok) {
    return {
      ok: false,
      outcome: {
        ok: false,
        error: `Resposta incompleta da IA (${validated.error}). Tente novamente.`,
        status: 502,
      },
    };
  }

  return {
    ok: true,
    plano: {
      ...validated.value,
      modoDemo: false,
    },
  };
}

/**
 * Gera um plano de aula ENEM com Gemini Flash (zero imagens), aplicando saída estruturada
 * e no máximo 1 refinamento automático caso a auditoria pedagógica reprove o rascunho.
 */
export async function generateEnemPlanoWithGemini(
  tema: string,
  apiKey: string,
  options: GeminiLessonProviderOptions = {}
): Promise<LessonGenerationOutcome> {
  const candidates = resolveGeminiModelCandidates(options.model);
  const invoke = options.invoke ?? createSdkTextInvoker(apiKey);

  const firstAttempt = await invokeModelCandidates(invoke, candidates, {
    systemInstruction: ENEM_LESSON_SYSTEM_PROMPT,
    contents: buildLessonUserPrompt(tema),
    responseSchema: ENEM_LESSON_RESPONSE_SCHEMA,
    temperature: 0.45,
  });
  if (!firstAttempt.ok) return firstAttempt.outcome;

  const firstParsed = parseValidatedPlano(firstAttempt.rawText, tema);
  if (!firstParsed.ok) return firstParsed.outcome;

  const firstAudit = auditPlanoPedagogico(firstParsed.plano);
  if (firstAudit.passed) {
    return { ok: true, plano: firstParsed.plano };
  }

  const retryCandidates = [
    firstAttempt.usedModel,
    ...candidates.filter((model) => model !== firstAttempt.usedModel),
  ];

  // Auto-refinamento cirúrgico: no máximo 1 retry quando a auditoria reprovar
  const retryAttempt = await invokeModelCandidates(invoke, retryCandidates, {
    systemInstruction: ENEM_LESSON_SYSTEM_PROMPT,
    contents: buildPedagogyCorrectionPrompt(tema, firstAttempt.rawText, firstAudit.warnings),
    responseSchema: ENEM_LESSON_RESPONSE_SCHEMA,
    temperature: 0.35,
  });
  if (!retryAttempt.ok) return retryAttempt.outcome;

  const retryParsed = parseValidatedPlano(retryAttempt.rawText, tema);
  if (!retryParsed.ok) return retryParsed.outcome;

  const retryAudit = auditPlanoPedagogico(retryParsed.plano);
  if (hasCriticalPedagogyError(retryAudit)) {
    return {
      ok: false,
      status: 502,
      error:
        "A aula gerada violou diretriz pedagógica crítica do ENEM. Tente gerar novamente.",
    };
  }

  return { ok: true, plano: retryParsed.plano };
}

export function createGeminiLessonProvider(
  apiKey: string,
  options: GeminiLessonProviderOptions = {}
): LessonGeneratorPort {
  return {
    generate: (tema) => generateEnemPlanoWithGemini(tema, apiKey, options),
  };
}
