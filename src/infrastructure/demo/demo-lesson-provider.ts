import type { LessonGeneratorPort } from "@/application/ports/ai-providers";
import { buildDemoPlano } from "./demo-data";

export const demoLessonProvider: LessonGeneratorPort = {
  async generate(tema: string) {
    return {
      ok: true,
      plano: buildDemoPlano(tema),
    };
  },
};
