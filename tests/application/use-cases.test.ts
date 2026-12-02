import assert from "node:assert/strict";
import test from "node:test";
import { exploreNotebookUseCase } from "@/application/explore-notebook";
import { generateLessonUseCase } from "@/application/generate-lesson";
import { buildDemoPlano } from "@/infrastructure/demo/demo-data";
import { demoLessonProvider } from "@/infrastructure/demo/demo-lesson-provider";

test("generateLessonUseCase usa demoGenerator quando aiGenerator não está configurado", async () => {
  const outcome = await generateLessonUseCase("Saúde mental entre jovens no Brasil", {
    demoGenerator: demoLessonProvider,
  });

  assert.equal(outcome.ok, true);
  if (outcome.ok) {
    assert.equal(outcome.plano.modoDemo, true);
    assert.equal(outcome.plano.tema, "Saúde mental entre jovens no Brasil");
  }
});

test("generateLessonUseCase delega para aiGenerator quando presente e propaga erros", async () => {
  const demo = buildDemoPlano("Impactos da IA na educação");
  const aiSuccess = await generateLessonUseCase(demo.tema, {
    aiGenerator: {
      async generate() {
        return { ok: true, plano: { ...demo, modoDemo: false } };
      },
    },
    demoGenerator: demoLessonProvider,
  });

  assert.equal(aiSuccess.ok, true);
  if (aiSuccess.ok) {
    assert.equal(aiSuccess.plano.modoDemo, false);
  }

  const aiFailure = await generateLessonUseCase(demo.tema, {
    aiGenerator: {
      async generate() {
        return { ok: false, error: "Formato inválido", status: 502 };
      },
    },
    demoGenerator: demoLessonProvider,
  });

  assert.deepEqual(aiFailure, {
    ok: false,
    error: "Formato inválido",
    status: 502,
  });
});

test("exploreNotebookUseCase usa aiChat quando retorna resposta e faz fallback para buildGroundedReply", async () => {
  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");

  const aiResponse = await exploreNotebookUseCase("Qual a tese?", plano, {
    aiChat: {
      async answer() {
        return { content: "Resposta gerada pelo provedor de IA.", citations: ["Introdução"] };
      },
    },
  });
  assert.equal(aiResponse.content, "Resposta gerada pelo provedor de IA.");
  assert.deepEqual(aiResponse.citations, ["Introdução"]);

  const fallbackFromNull = await exploreNotebookUseCase("Mostre o checklist C5", plano, {
    aiChat: {
      async answer() {
        return null;
      },
    },
  });
  assert.match(fallbackFromNull.content, /Agente:/);

  const offlineFallback = await exploreNotebookUseCase("Quais repertórios devo usar?", plano, {});
  assert.match(offlineFallback.content, /Byung-Chul Han/);
});

test("CA-12: generateLessonUseCase bloqueia com 502 plano de IA com PROMESSA_DE_NOTA e libera plano sem erro crítico", async () => {
  const basePlano = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const blocked = await generateLessonUseCase(basePlano.tema, {
    aiGenerator: {
      async generate() {
        return {
          ok: true,
          plano: {
            ...basePlano,
            modoDemo: false,
            estruturaEnem: {
              ...basePlano.estruturaEnem,
              introducao: {
                ...basePlano.estruturaEnem.introducao,
                teseSugerida: "Com esta fórmula você vai gabaritar e ter nota 1000 garantida.",
              },
            },
          },
        };
      },
    },
    demoGenerator: demoLessonProvider,
  });

  assert.equal(blocked.ok, false);
  if (!blocked.ok) {
    assert.equal(blocked.status, 502);
  }

  const allowedWithoutCriticalError = await generateLessonUseCase(basePlano.tema, {
    aiGenerator: {
      async generate() {
        return {
          ok: true,
          plano: {
            ...basePlano,
            modoDemo: false,
            estruturaEnem: {
              ...basePlano.estruturaEnem,
              d1: { ...basePlano.estruturaEnem.d1, titulo: "Omissão estatal" },
              d2: { ...basePlano.estruturaEnem.d2, titulo: "Negligência sociocultural" },
            },
          },
        };
      },
    },
    demoGenerator: demoLessonProvider,
  });

  assert.equal(allowedWithoutCriticalError.ok, true);
  if (allowedWithoutCriticalError.ok) {
    assert.equal(allowedWithoutCriticalError.plano.modoDemo, false);
  }
});

test("CA-15: exploreNotebookUseCase propaga selectedSources para aiChat e fallback offline", async () => {
  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");
  let capturedSelected: unknown;

  await exploreNotebookUseCase(
    "Quais palavras-chave devo usar?",
    plano,
    {
      aiChat: {
        async answer(_p, _plano, selectedSources) {
          capturedSelected = selectedSources;
          return { content: "Ok", citations: ["Palavras-chave"] };
        },
      },
    },
    { keywords: ["Hiperconectividade"], concepts: [] }
  );

  assert.deepEqual(capturedSelected, {
    keywords: ["Hiperconectividade"],
    concepts: [],
  });

  const fallbackReply = await exploreNotebookUseCase(
    "Quais palavras-chave e conceitos devo usar?",
    plano,
    {},
    { keywords: ["Hiperconectividade"], concepts: [] }
  );
  assert.match(fallbackReply.content, /Hiperconectividade/);
  assert.equal(fallbackReply.content.includes("Estigma psicossocial"), false);
});
