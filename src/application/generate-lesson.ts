import type {
  LessonGenerationOutcome,
  LessonGeneratorPort,
} from "@/application/ports/ai-providers";
import {
  auditPlanoPedagogico,
  hasCriticalPedagogyError,
} from "@/domain/enem/pedagogy-audit";

export interface GenerateLessonDependencies {
  aiGenerator?: LessonGeneratorPort;
  demoGenerator: LessonGeneratorPort;
}

/** Caso de uso de geração de plano ENEM com guarda pedagógica para respostas da IA. */
export async function generateLessonUseCase(
  tema: string,
  deps: GenerateLessonDependencies
): Promise<LessonGenerationOutcome> {
  if (deps.aiGenerator) {
    const outcome = await deps.aiGenerator.generate(tema);
    if (outcome.ok && !outcome.plano.modoDemo) {
      const audit = auditPlanoPedagogico(outcome.plano);
      if (hasCriticalPedagogyError(audit)) {
        return {
          ok: false,
          status: 502,
          error:
            "O plano gerado não atendeu às diretrizes pedagógicas obrigatórias do ENEM. Tente novamente.",
        };
      }
    }
    return outcome;
  }
  return deps.demoGenerator.generate(tema);
}
