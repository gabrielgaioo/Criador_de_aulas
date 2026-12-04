import assert from "node:assert/strict";
import test from "node:test";
import type { EnemPlanoRedacao } from "@/domain/enem/types";
import {
  DEFAULT_GEMINI_MODEL,
  ENEM_CHAT_SYSTEM_PROMPT,
  ENEM_LESSON_RESPONSE_SCHEMA,
  ENEM_LESSON_SYSTEM_PROMPT,
  resolveGeminiModel,
  resolveGeminiModelCandidates,
} from "@/infrastructure/ai/enem-prompt";
import {
  buildChatContextPayload,
  createGeminiChatProvider,
} from "@/infrastructure/ai/gemini-chat-provider";
import { generateEnemPlanoWithGemini } from "@/infrastructure/ai/gemini-lesson-provider";
import { buildDemoPlano } from "@/infrastructure/demo/demo-data";

function buildValidAiPayloadJson(overrides?: Partial<EnemPlanoRedacao>): string {
  const base = buildDemoPlano("Inteligência artificial na educação brasileira");
  const payload = {
    tema: base.tema,
    eixoTematico: base.eixoTematico,
    recorteTematico: base.recorteTematico,
    palavrasChave: base.palavrasChave,
    conceitos: base.conceitos,
    estruturaEnem: {
      ...base.estruturaEnem,
      d1: {
        ...base.estruturaEnem.d1,
        repertorios: [
          {
            titulo: "História da informatização escolar no Brasil (ProInfo)",
            tipo: "História",
            autorOuFonte: "Ministério da Educação (1997)",
            resumo:
              "Programa federal criado para levar computadores às escolas públicas brasileiras, revelando gargalos antigos de manutenção e conectividade.",
            comoConectar:
              "Relacione aos desafios atuais de infraestrutura para o uso da inteligência artificial na educação brasileira.",
            indicadoPara: "D1",
            precisaVerificacao: false,
          },
          base.estruturaEnem.d1.repertorios[1],
        ],
      },
    },
    ...overrides,
  };
  return JSON.stringify(payload);
}

test("CA-09: prompt e schema do Gemini Flash reforçam anti-coringa, contraste Bom vs. Ruim e zero imagens/mapa redundante", () => {
  assert.match(ENEM_LESSON_SYSTEM_PROMPT, /ZERO PROMESSA DE NOTA/i);
  assert.match(ENEM_LESSON_SYSTEM_PROMPT, /ANTI-CORINGA/i);
  assert.match(ENEM_LESSON_SYSTEM_PROMPT, /RUIM[\s\S]*BOM/);
  assert.equal(ENEM_LESSON_SYSTEM_PROMPT.toLowerCase().includes("imagen-3.0"), false);

  assert.match(ENEM_CHAT_SYSTEM_PROMPT, /fontesSelecionadasVazias/);

  const schemaProps = ENEM_LESSON_RESPONSE_SCHEMA.properties ?? {};
  assert.equal("imagens" in schemaProps, false);
  assert.equal("mapaMental" in schemaProps, false);
  assert.equal("estruturaEnem" in schemaProps, true);
});

test("CA-10: 1ª resposta aprovada consome apenas 1 chamada e retorna modoDemo=false", async () => {
  let calls = 0;
  let capturedModel = "";
  let capturedTemp = -1;

  const outcome = await generateEnemPlanoWithGemini(
    "Inteligência artificial na educação brasileira",
    "fake-key",
    {
      invoke: async (params) => {
        calls += 1;
        capturedModel = params.model;
        capturedTemp = params.temperature;
        return buildValidAiPayloadJson();
      },
    }
  );

  assert.equal(calls, 1);
  assert.equal(capturedModel, DEFAULT_GEMINI_MODEL);
  assert.equal(capturedTemp, 0.45);
  assert.equal(outcome.ok, true);
  if (outcome.ok) {
    assert.equal(outcome.plano.modoDemo, false);
    assert.equal(outcome.plano.tema, "Inteligência artificial na educação brasileira");
  }
});

test("CA-11: resposta reprovada na auditoria dispara no máximo 1 retry corretivo cirúrgico", async () => {
  const base = buildDemoPlano("Inteligência artificial na educação brasileira");
  const badPayload = JSON.stringify({
    ...JSON.parse(buildValidAiPayloadJson()),
    estruturaEnem: {
      ...base.estruturaEnem,
      d1: {
        ...base.estruturaEnem.d1,
        titulo: "Omissão estatal",
      },
      d2: {
        ...base.estruturaEnem.d2,
        titulo: "Negligência sociocultural",
      },
    },
  });

  const prompts: string[] = [];
  const temperatures: number[] = [];

  const outcome = await generateEnemPlanoWithGemini(base.tema, "fake-key", {
    invoke: async (params) => {
      prompts.push(params.contents);
      temperatures.push(params.temperature);
      return prompts.length === 1 ? badPayload : buildValidAiPayloadJson();
    },
  });

  assert.equal(prompts.length, 2);
  assert.deepEqual(temperatures, [0.45, 0.35]);
  assert.match(prompts[1], /D1_D2_GENERICOS_OU_REPETIDOS/);
  assert.equal(outcome.ok, true);
});

test("CA-11: se retry corrigir PROMESSA_DE_NOTA mas mantiver erro heurístico, entrega o plano refinado (ok=true)", async () => {
  const base = buildDemoPlano("Inteligência artificial na educação brasileira");
  const firstWithPromise = JSON.stringify({
    ...JSON.parse(buildValidAiPayloadJson()),
    estruturaEnem: {
      ...base.estruturaEnem,
      introducao: {
        ...base.estruturaEnem.introducao,
        teseSugerida: "Use esta tese para ter nota 1000 garantida no ENEM.",
      },
    },
  });

  const retryWithoutPromiseButHeuristic = JSON.stringify({
    ...JSON.parse(buildValidAiPayloadJson()),
    estruturaEnem: {
      ...base.estruturaEnem,
      d1: {
        ...base.estruturaEnem.d1,
        titulo: "Omissão estatal",
      },
      d2: {
        ...base.estruturaEnem.d2,
        titulo: "Negligência sociocultural",
      },
    },
  });

  let calls = 0;
  const outcome = await generateEnemPlanoWithGemini(base.tema, "fake-key", {
    invoke: async () => {
      calls += 1;
      return calls === 1 ? firstWithPromise : retryWithoutPromiseButHeuristic;
    },
  });

  assert.equal(calls, 2);
  assert.equal(outcome.ok, true);
  if (outcome.ok) {
    assert.equal(outcome.plano.modoDemo, false);
    assert.equal(outcome.plano.estruturaEnem.d1.titulo, "Omissão estatal");
  }
});

test("CA-12: quando PROMESSA_DE_NOTA persiste na 2ª tentativa, encerra em 2 chamadas com status 502", async () => {
  const base = buildDemoPlano("Inteligência artificial na educação brasileira");
  const badJson = JSON.stringify({
    ...JSON.parse(buildValidAiPayloadJson()),
    estruturaEnem: {
      ...base.estruturaEnem,
      introducao: {
        ...base.estruturaEnem.introducao,
        teseSugerida: "Com esta redação você terá nota 1000 garantida no ENEM.",
      },
    },
  });

  let calls = 0;
  const outcome = await generateEnemPlanoWithGemini(base.tema, "fake-key", {
    invoke: async () => {
      calls += 1;
      return badJson;
    },
  });

  assert.equal(calls, 2);
  assert.deepEqual(
    { ok: outcome.ok, status: !outcome.ok ? outcome.status : undefined },
    { ok: false, status: 502 }
  );
});

test("CA-13: erro 429 / RESOURCE_EXHAUSTED retorna status 429 diretamente e também quando ocorre no retry", async () => {
  const directOutcome = await generateEnemPlanoWithGemini(
    "Desafios da mobilidade urbana no Brasil",
    "fake-key",
    {
      invoke: async () => {
        throw new Error("429 RESOURCE_EXHAUSTED: Quota exceeded for free tier");
      },
    }
  );

  assert.equal(directOutcome.ok, false);
  if (!directOutcome.ok) {
    assert.equal(directOutcome.status, 429);
    assert.match(directOutcome.error, /limite.*cota|API gratuita/i);
  }

  const base = buildDemoPlano("Inteligência artificial na educação brasileira");
  const firstRejected = JSON.stringify({
    ...JSON.parse(buildValidAiPayloadJson()),
    estruturaEnem: {
      ...base.estruturaEnem,
      d1: { ...base.estruturaEnem.d1, titulo: "Omissão estatal" },
      d2: { ...base.estruturaEnem.d2, titulo: "Negligência sociocultural" },
    },
  });

  let calls = 0;
  const retryRateLimitOutcome = await generateEnemPlanoWithGemini(base.tema, "fake-key", {
    invoke: async () => {
      calls += 1;
      if (calls === 1) return firstRejected;
      throw new Error("429 RESOURCE_EXHAUSTED: Quota exceeded during retry");
    },
  });

  assert.equal(calls, 2);
  assert.equal(retryRateLimitOutcome.ok, false);
  if (!retryRateLimitOutcome.ok) {
    assert.equal(retryRateLimitOutcome.status, 429);
    assert.match(retryRateLimitOutcome.error, /limite.*cota|API gratuita/i);
  }
});

test("CA-14: resolveGeminiModel e resolveGeminiModelCandidates usam gemini-3.8-flash como padrão e montam fallback Flash", () => {
  assert.equal(DEFAULT_GEMINI_MODEL, "gemini-3.8-flash");
  assert.equal(resolveGeminiModel(" gemini-3.6-flash "), "gemini-3.6-flash");
  assert.equal(resolveGeminiModel(""), "gemini-3.8-flash");
  assert.equal(resolveGeminiModel(undefined), "gemini-3.8-flash");

  assert.deepEqual(resolveGeminiModelCandidates(undefined), [
    "gemini-3.8-flash",
    "gemini-3.6-flash",
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
  ]);
  assert.deepEqual(resolveGeminiModelCandidates("gemini-3.6-flash"), [
    "gemini-3.6-flash",
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
  ]);
});

test("Fallback de modelo: 503/404 no modelo primário aciona o próximo Flash disponível e 503 total devolve 503", async () => {
  const attemptedModels: string[] = [];
  const recovered = await generateEnemPlanoWithGemini(
    "Inteligência artificial na educação brasileira",
    "fake-key",
    {
      invoke: async (params) => {
        attemptedModels.push(params.model);
        if (params.model === "gemini-3.8-flash") {
          throw { status: 503, message: "503 UNAVAILABLE" };
        }
        return buildValidAiPayloadJson();
      },
    }
  );

  assert.equal(recovered.ok, true);
  assert.deepEqual(attemptedModels, ["gemini-3.8-flash", "gemini-3.6-flash"]);

  const allDownModels: string[] = [];
  const allOverloaded = await generateEnemPlanoWithGemini(
    "Inteligência artificial na educação brasileira",
    "fake-key",
    {
      invoke: async (params) => {
        allDownModels.push(params.model);
        throw { status: 503, message: "503 UNAVAILABLE: high demand" };
      },
    }
  );

  assert.equal(allDownModels.length, 4);
  assert.equal(allOverloaded.ok, false);
  if (!allOverloaded.ok) {
    assert.equal(allOverloaded.status, 503);
    assert.match(allOverloaded.error, /503|congestionados/i);
  }
});

test("CA-15: gemini-chat-provider filtra palavras-chave e conceitos por selectedSources e garante fallback em erro", async () => {
  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");

  const partialContext = buildChatContextPayload(plano, {
    keywords: ["Saúde mental"],
    concepts: ["Sociedade do Cansaço"],
  });
  assert.deepEqual(
    partialContext.palavrasChave.map((k) => k.termo),
    ["Saúde mental"]
  );
  assert.deepEqual(
    partialContext.conceitos.map((c) => c.nome),
    ["Sociedade do Cansaço"]
  );

  const emptyContext = buildChatContextPayload(plano, { keywords: [], concepts: [] });
  assert.equal(emptyContext.palavrasChave.length, 0);
  assert.equal(emptyContext.conceitos.length, 0);
  assert.equal(emptyContext.fontesSelecionadasVazias, true);

  let sentContents = "";
  const chatProvider = createGeminiChatProvider("fake-key", {
    model: "gemini-custom-flash",
    invoke: async (params) => {
      sentContents = params.contents;
      assert.equal(params.model, "gemini-custom-flash");
      assert.match(params.systemInstruction, /fontesSelecionadasVazias/);
      return JSON.stringify({
        content: "Use Saúde mental no D2 com Sociedade do Cansaço.",
        citations: [],
      });
    },
  });

  const reply = await chatProvider.answer("Como usar no D2?", plano, {
    keywords: ["Saúde mental"],
    concepts: ["Sociedade do Cansaço"],
  });
  assert.match(sentContents, /Saúde mental/);
  assert.equal(sentContents.includes('"termo":"Jovens"'), false);
  assert.match(sentContents, /"conceitos":\[\{"nome":"Sociedade do Cansaço"/);
  assert.equal(sentContents.includes("Acolhimento Escolar e Psicologia Educacional"), false);
  assert.deepEqual(reply, {
    content: "Use Saúde mental no D2 com Sociedade do Cansaço.",
    citations: ["Caderno ENEM"],
  });

  const errorProvider = createGeminiChatProvider("fake-key", {
    invoke: async () => {
      throw new Error("Network failure");
    },
  });
  const nullOnError = await errorProvider.answer("Qual a tese?", plano);
  assert.equal(nullOnError, null);
});

test("CA-18: ENEM_LESSON_RESPONSE_SCHEMA e ENEM_LESSON_SYSTEM_PROMPT exigem palavras literais do título com 3 sinônimos", () => {
  const palavrasChaveSchema = ENEM_LESSON_RESPONSE_SCHEMA.properties?.palavrasChave;
  assert.ok(palavrasChaveSchema);
  assert.equal(palavrasChaveSchema.minItems, "3");

  const itemSchema = palavrasChaveSchema.items;
  assert.ok(itemSchema);
  assert.equal(itemSchema.required?.includes("sinonimos"), true);

  const sinonimosSchema = itemSchema.properties?.sinonimos;
  assert.ok(sinonimosSchema);
  assert.equal(sinonimosSchema.minItems, "3");
  assert.equal(sinonimosSchema.maxItems, "3");

  assert.match(ENEM_LESSON_SYSTEM_PROMPT, /palavras ou expressões centrais literais do título/i);
  assert.match(ENEM_LESSON_SYSTEM_PROMPT, /exatamente 3 sinônimos/i);
  assert.match(ENEM_LESSON_SYSTEM_PROMPT, /"sinonimos"/);
});
