import assert from "node:assert/strict";
import test from "node:test";
import { buildDemoPlano } from "../demo-data";
import { parseClientPlanoPayload, parseExplorarRequest } from "../enem-validation";
import { buildGroundedReply } from "../notebook-assistant";
import { initialWorkspaceState, workspaceReducer } from "../workspace-reducer";

test("workspaceReducer transita de idle -> loading -> ready e gerencia notas e fontes", () => {
  const plano = buildDemoPlano("Desafios para a valorização da saúde mental entre os jovens no Brasil");

  const loading = workspaceReducer(initialWorkspaceState, {
    type: "START_GENERATION",
    tema: plano.tema,
  });
  assert.equal(loading.kind, "loading");

  const ready = workspaceReducer(loading, {
    type: "GENERATION_SUCCESS",
    plano,
  });
  assert.equal(ready.kind, "ready");
  if (ready.kind !== "ready") return;

  assert.equal(ready.notebooks.length, 1);
  assert.equal(ready.canvasView, "estrutura");
  assert.equal(ready.selectedKeywords.length, plano.palavrasChave.length);

  const withNote = workspaceReducer(ready, {
    type: "ADD_NOTE",
    titulo: "Minha Tese",
    conteudo: plano.estruturaEnem.introducao.teseSugerida,
    tag: "Tese",
  });
  assert.equal(withNote.kind, "ready");
  if (withNote.kind !== "ready") return;

  assert.equal(withNote.notes.length, 1);
  assert.equal(withNote.notebooks[0].notes.length, 1);

  const toggled = workspaceReducer(withNote, {
    type: "TOGGLE_KEYWORD_SOURCE",
    termo: plano.palavrasChave[0].termo,
  });
  assert.equal(toggled.kind, "ready");
  if (toggled.kind === "ready") {
    assert.equal(toggled.selectedKeywords.length, plano.palavrasChave.length - 1);
  }
});

test("buildDemoPlano entrega conteúdo especializado para Saúde Mental e IA na Educação", () => {
  const saude = buildDemoPlano("Saúde mental entre jovens no Brasil");
  assert.match(saude.eixoTematico, /Saúde/i);
  assert.equal(
    saude.conceitos.some((c) => c.nome.includes("Sociedade do Cansaço")),
    true
  );

  const ia = buildDemoPlano("Os impactos da inteligência artificial na educação brasileira");
  assert.match(ia.eixoTematico, /Educação/i);
  assert.equal(
    ia.conceitos.some((c) => c.nome.includes("Pedagogia da Autonomia")),
    true
  );
});

test("parseClientPlanoPayload e parseExplorarRequest validam dados nas fronteiras", () => {
  const plano = buildDemoPlano("Inteligência artificial na educação");
  const parsedPlano = parseClientPlanoPayload(plano);
  assert.equal(parsedPlano.ok, true);

  const validExplore = parseExplorarRequest({
    pergunta: "Mostre o checklist da Conclusão C5",
    plano,
  });
  assert.equal(validExplore.ok, true);

  const invalidExplore = parseExplorarRequest({ pergunta: "a", plano });
  assert.equal(invalidExplore.ok, false);
});

test("buildGroundedReply responde ancorado nas seções do caderno ativo", () => {
  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");

  const c5Reply = buildGroundedReply(plano, "Mostre os 5 elementos da conclusão C5");
  assert.match(c5Reply.content, /Agente:/);
  assert.match(c5Reply.content, /Detalhamento:/);
  assert.equal(c5Reply.citations.length > 0, true);

  const repReply = buildGroundedReply(plano, "Quais repertórios devo usar?");
  assert.match(repReply.content, /Byung-Chul Han/);
});
