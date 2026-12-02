import type { EnemPlanoRedacao, SelectedSources } from "@/domain/enem/types";
import type { AssistantReply } from "@/domain/notebook/assistant";

export type LessonGenerationOutcome =
  | { ok: true; plano: EnemPlanoRedacao }
  | { ok: false; error: string; status: number };

export interface LessonGeneratorPort {
  generate(tema: string): Promise<LessonGenerationOutcome>;
}

export interface NotebookChatPort {
  answer(
    pergunta: string,
    plano: EnemPlanoRedacao,
    selectedSources?: SelectedSources
  ): Promise<AssistantReply | null>;
}
