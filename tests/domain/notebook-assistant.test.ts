import assert from "node:assert/strict";
import test from "node:test";
import { buildGroundedReply, buildInitialChat } from "@/domain/notebook/assistant";
import { buildDemoPlano } from "@/infrastructure/demo/demo-data";

test("CA-07: buildGroundedReply respeita selectedSources parciais omitindo itens desmarcados", () => {
  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");

  const reply = buildGroundedReply(plano, "Quais palavras-chave e conceitos devo usar?", {
    keywords: ["Saúde mental"],
    concepts: ["Sociedade do Cansaço"],
  });

  assert.match(reply.content, /Saúde mental/);
  assert.match(reply.content, /Sociedade do Cansaço/);
  assert.equal(reply.content.includes("Jovens"), false);
  assert.equal(reply.content.includes("Saúde como Direito Social Integral"), false);
  assert.equal(reply.citations.length > 0, true);
});

test("CA-07: buildGroundedReply informa quando nenhuma fonte está marcada e usa estrutura principal", () => {
  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");

  const reply = buildGroundedReply(plano, "Mostre as palavras-chave e conceitos", {
    keywords: [],
    concepts: [],
  });

  assert.match(reply.content, /Nenhuma palavra-chave ou conceito está marcado/i);
  assert.equal(reply.content.includes("Palavras-chave:"), false);
  assert.equal(reply.content.includes("Conceitos-chave:"), false);
  assert.equal(reply.content.includes("Byung-Chul Han"), false);
  assert.deepEqual(reply.citations, ["Introdução", "D1", "D2", "Conclusão"]);
});

test("CA-07: buildGroundedReply mantém comportamento padrão quando selectedSources é omitido", () => {
  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const reply = buildGroundedReply(plano, "Quais palavras-chave devo usar?");

  assert.match(reply.content, /Saúde mental/);
  assert.match(reply.content, /Sociedade do Cansaço/);
  assert.equal(reply.citations.includes("Palavras-chave"), true);
});

test("buildGroundedReply retorna citations ['Estrutura ENEM'] quando palavrasChave e conceitos estão vazios", () => {
  const base = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const planoSemFontes = {
    ...base,
    palavrasChave: [],
    conceitos: [],
  };

  const reply = buildGroundedReply(
    planoSemFontes,
    "Qual vocabulário e conceito devo usar na redação?"
  );

  assert.deepEqual(reply.citations, ["Estrutura ENEM"]);
  assert.match(reply.content, /ainda não possui palavras-chave ou conceitos/i);
});

test("buildInitialChat não menciona referências visuais, imagens, notas nem fixar", () => {
  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const turns = buildInitialChat(plano);

  assert.equal(turns.length, 1);
  assert.equal(turns[0].content.toLowerCase().includes("referências visuais"), false);
  assert.equal(turns[0].content.toLowerCase().includes("imagens"), false);
  assert.equal(turns[0].content.toLowerCase().includes("notas"), false);
  assert.equal(turns[0].content.toLowerCase().includes("fixar"), false);
});
