import type { NotebookChatPort } from "@/application/ports/ai-providers";
import type { EnemPlanoRedacao, SelectedSources } from "@/domain/enem/types";
import { buildGroundedReply, type AssistantReply } from "@/domain/notebook/assistant";

export interface ExploreNotebookDependencies {
  aiChat?: NotebookChatPort;
}

/** Caso de uso de perguntas ao caderno com respeito às fontes selecionadas e fallback offline. */
export async function exploreNotebookUseCase(
  pergunta: string,
  plano: EnemPlanoRedacao,
  deps: ExploreNotebookDependencies,
  selectedSources?: SelectedSources
): Promise<AssistantReply> {
  if (deps.aiChat) {
    const aiReply = await deps.aiChat.answer(pergunta, plano, selectedSources);
    if (aiReply) {
      return aiReply;
    }
  }

  return buildGroundedReply(plano, pergunta, selectedSources);
}
