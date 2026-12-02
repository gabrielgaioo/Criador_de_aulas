import type { NotebookChatPort } from "@/application/ports/ai-providers";
import type { EnemPlanoRedacao, SelectedSources } from "@/domain/enem/types";
import type { AssistantReply } from "@/domain/notebook/assistant";
import {
  ENEM_CHAT_RESPONSE_SCHEMA,
  ENEM_CHAT_SYSTEM_PROMPT,
  resolveGeminiModelCandidates,
} from "./enem-prompt";
import {
  createSdkTextInvoker,
  isFallbackEligibleModelError,
  stripJsonFences,
  type GeminiTextInvoker,
} from "./gemini-lesson-provider";

export interface GeminiChatProviderOptions {
  model?: string;
  invoke?: GeminiTextInvoker;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/** Filtra o contexto do caderno enviado ao modelo de acordo com as fontes marcadas. */
export function buildChatContextPayload(
  plano: EnemPlanoRedacao,
  selectedSources?: SelectedSources
) {
  let palavrasChave = plano.palavrasChave;
  let conceitos = plano.conceitos;
  let fontesSelecionadasVazias = false;

  if (selectedSources) {
    const keywordSet = new Set(selectedSources.keywords.map(normalize));
    const conceptSet = new Set(selectedSources.concepts.map(normalize));

    palavrasChave = plano.palavrasChave.filter((k) => keywordSet.has(normalize(k.termo)));
    conceitos = plano.conceitos.filter((c) => conceptSet.has(normalize(c.nome)));
    fontesSelecionadasVazias = palavrasChave.length === 0 && conceitos.length === 0;
  }

  return {
    tema: plano.tema,
    eixoTematico: plano.eixoTematico,
    recorteTematico: plano.recorteTematico,
    palavrasChave,
    conceitos,
    estruturaEnem: plano.estruturaEnem,
    ...(fontesSelecionadasVazias ? { fontesSelecionadasVazias: true } : {}),
  };
}

async function askGeminiGrounded(
  pergunta: string,
  plano: EnemPlanoRedacao,
  apiKey: string,
  selectedSources?: SelectedSources,
  options: GeminiChatProviderOptions = {}
): Promise<AssistantReply | null> {
  const candidates = resolveGeminiModelCandidates(options.model);
  const invoke = options.invoke ?? createSdkTextInvoker(apiKey);
  const context = JSON.stringify(buildChatContextPayload(plano, selectedSources));
  const contents = `Fontes do caderno (JSON):\n${context}\n\nPergunta do usuário:\n${pergunta}`;

  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    const hasNext = i < candidates.length - 1;
    try {
      const rawText = await invoke({
        model,
        systemInstruction: ENEM_CHAT_SYSTEM_PROMPT,
        contents,
        responseSchema: ENEM_CHAT_RESPONSE_SCHEMA,
        temperature: 0.35,
      });

      if (!rawText) return null;
      const parsed: unknown = JSON.parse(stripJsonFences(rawText));
      if (
        typeof parsed === "object" &&
        parsed !== null &&
        "content" in parsed &&
        typeof parsed.content === "string" &&
        parsed.content.trim().length > 0
      ) {
        const rawCitations =
          "citations" in parsed && Array.isArray(parsed.citations)
            ? parsed.citations
                .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
                .map((c) => c.trim())
                .slice(0, 4)
            : [];
        return {
          content: parsed.content.trim(),
          citations: rawCitations.length > 0 ? rawCitations : ["Caderno ENEM"],
        };
      }
      return null;
    } catch (err) {
      if (isFallbackEligibleModelError(err) && hasNext) {
        continue;
      }
      return null;
    }
  }

  return null;
}

export function createGeminiChatProvider(
  apiKey: string,
  options: GeminiChatProviderOptions = {}
): NotebookChatPort {
  return {
    answer: (pergunta, plano, selectedSources) =>
      askGeminiGrounded(pergunta, plano, apiKey, selectedSources, options),
  };
}
