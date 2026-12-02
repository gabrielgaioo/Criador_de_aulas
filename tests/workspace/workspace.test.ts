import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { parseClientPlanoPayload, parseExplorarRequest } from "@/domain/enem/validation";
import { buildGroundedReply } from "@/domain/notebook/assistant";
import { copyTextSafely } from "@/features/workspace/clipboard";
import {
  buildExploreRequestBody,
  buildMarkdownFilename,
  initialWorkspaceState,
  workspaceReducer,
} from "@/features/workspace/workspace-reducer";
import { buildDemoPlano } from "@/infrastructure/demo/demo-data";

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

test("CA-17 e CA-18: UPDATE_PLANO e notas fixadas mantêm cadernos salvos e mapaMental sincronizados", () => {
  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const loading = workspaceReducer(initialWorkspaceState, {
    type: "START_GENERATION",
    tema: plano.tema,
  });
  const ready = workspaceReducer(loading, { type: "GENERATION_SUCCESS", plano });
  assert.equal(ready.kind, "ready");
  if (ready.kind !== "ready") return;

  const editedPlano = {
    ...ready.plano,
    estruturaEnem: {
      ...ready.plano.estruturaEnem,
      d1: {
        ...ready.plano.estruturaEnem.d1,
        titulo: "Novo eixo D1 editado pela professora",
        argumentos: ready.plano.estruturaEnem.d1.argumentos.map((arg, idx) =>
          idx === 0 ? { ...arg, causa: "Causa D1 editada", consequencia: "Consequência D1 editada" } : arg
        ),
        repertorios: ready.plano.estruturaEnem.d1.repertorios.map((rep, idx) =>
          idx === 0 ? { ...rep, comoConectar: "Conexão D1 editada pela professora." } : rep
        ),
      },
      d2: {
        ...ready.plano.estruturaEnem.d2,
        titulo: "Novo eixo D2 editado pela professora",
        argumentos: ready.plano.estruturaEnem.d2.argumentos.map((arg, idx) =>
          idx === 0 ? { ...arg, causa: "Causa D2 editada", consequencia: "Consequência D2 editada" } : arg
        ),
        repertorios: ready.plano.estruturaEnem.d2.repertorios.map((rep, idx) =>
          idx === 0 ? { ...rep, comoConectar: "Conexão D2 editada pela professora." } : rep
        ),
      },
      conclusao: {
        ...ready.plano.estruturaEnem.conclusao,
        propostasIntervencao: ready.plano.estruturaEnem.conclusao.propostasIntervencao.map(
          (prop, idx) => (idx === 0 ? { ...prop, agente: "Agente editado" } : prop)
        ),
      },
    },
  };

  const afterPlanEdit = workspaceReducer(ready, { type: "UPDATE_PLANO", plano: editedPlano });
  assert.equal(afterPlanEdit.kind, "ready");
  if (afterPlanEdit.kind !== "ready") return;

  const savedPlano = afterPlanEdit.notebooks[0].plano;
  assert.equal(savedPlano.estruturaEnem.d1.titulo, "Novo eixo D1 editado pela professora");
  assert.equal(savedPlano.estruturaEnem.d1.argumentos[0].causa, "Causa D1 editada");
  assert.equal(savedPlano.estruturaEnem.d1.argumentos[0].consequencia, "Consequência D1 editada");
  assert.equal(
    savedPlano.estruturaEnem.d1.repertorios[0].comoConectar,
    "Conexão D1 editada pela professora."
  );

  assert.equal(savedPlano.estruturaEnem.d2.titulo, "Novo eixo D2 editado pela professora");
  assert.equal(savedPlano.estruturaEnem.d2.argumentos[0].causa, "Causa D2 editada");
  assert.equal(savedPlano.estruturaEnem.d2.argumentos[0].consequencia, "Consequência D2 editada");
  assert.equal(
    savedPlano.estruturaEnem.d2.repertorios[0].comoConectar,
    "Conexão D2 editada pela professora."
  );

  assert.equal(savedPlano.estruturaEnem.conclusao.propostasIntervencao[0].agente, "Agente editado");
  assert.equal(
    afterPlanEdit.plano.mapaMental.children?.[1].children?.[0].label,
    "Novo eixo D1 editado pela professora"
  );
  assert.equal(
    afterPlanEdit.plano.mapaMental.children?.[2].children?.[0].label,
    "Novo eixo D2 editado pela professora"
  );
  assert.equal(
    afterPlanEdit.plano.mapaMental.children?.[3].children?.[0].label,
    "Agente editado"
  );

  const afterAdd = workspaceReducer(afterPlanEdit, {
    type: "ADD_NOTE",
    titulo: "Nota aula",
    conteudo: "Destacar agente na lousa",
    tag: "Intervenção",
  });
  assert.equal(afterAdd.kind, "ready");
  if (afterAdd.kind !== "ready") return;
  assert.equal(afterAdd.notes.length, 1);
  assert.equal(afterAdd.notebooks[0].notes.length, 1);

  const noteId = afterAdd.notes[0].id;
  const afterRemove = workspaceReducer(afterAdd, { type: "REMOVE_NOTE", id: noteId });
  assert.equal(afterRemove.kind, "ready");
  if (afterRemove.kind !== "ready") return;
  assert.equal(afterRemove.notes.length, 0);
  assert.equal(afterRemove.notebooks[0].notes.length, 0);
});

test("CA-19: buildExploreRequestBody envia selectedSources válidos para /api/explorar", () => {
  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const partialBody = buildExploreRequestBody(
    "Explique o vocabulário",
    plano,
    ["Hiperconectividade"],
    ["Sociedade do Cansaço"]
  );
  const parsedPartial = parseExplorarRequest(partialBody);
  assert.equal(parsedPartial.ok, true);
  if (parsedPartial.ok) {
    assert.deepEqual(parsedPartial.value.selectedSources, {
      keywords: ["Hiperconectividade"],
      concepts: ["Sociedade do Cansaço"],
    });
  }

  const emptyBody = buildExploreRequestBody("Resumo", plano, [], []);
  const parsedEmpty = parseExplorarRequest(emptyBody);
  assert.equal(parsedEmpty.ok, true);
  if (parsedEmpty.ok) {
    assert.deepEqual(parsedEmpty.value.selectedSources, { keywords: [], concepts: [] });
  }
});

test("CA-20: buildMarkdownFilename sanitiza acentos e caracteres especiais", () => {
  assert.equal(
    buildMarkdownFilename("Desafios da saúde mental: jovens & telas!"),
    "aula-prof-isa-desafios-da-saude-mental-jovens-telas.md"
  );
  assert.equal(buildMarkdownFilename("   "), "aula-prof-isa-redacao.md");
});

test("CA-21: copyTextSafely retorna false sem lançar exceção em ambiente Node sem DOM/clipboard", async () => {
  const copied = await copyTextSafely("texto");
  assert.equal(copied, false);
});

test("CA-22: UI remove imagens, PDF órfão e @media print; WorkspaceShell integra AbortController, guardas e selo Modo Demo visível", () => {
  const root = process.cwd();
  assert.equal(
    fs.existsSync(
      path.join(root, "src", "features", "workspace", "components", "PrintableLessonView.tsx")
    ),
    false
  );

  const repertoriosSrc = fs.readFileSync(
    path.join(root, "src", "features", "workspace", "components", "RepertoriosHub.tsx"),
    "utf8"
  );
  assert.equal(repertoriosSrc.includes("ImagensSection"), false);

  const studioSrc = fs.readFileSync(
    path.join(root, "src", "features", "workspace", "components", "StudioPane.tsx"),
    "utf8"
  );
  assert.equal(studioSrc.includes("ImageIcon"), false);
  assert.equal(studioSrc.includes('onSelectCanvasView("imagens")'), false);
  assert.equal(studioSrc.includes(">Imagens<"), false);
  assert.equal(studioSrc.includes("Imagens"), false);

  const globalsCss = fs.readFileSync(path.join(root, "src", "app", "globals.css"), "utf8");
  assert.equal(globalsCss.includes("@media print"), false);

  const shellSrc = fs.readFileSync(
    path.join(root, "src", "features", "workspace", "WorkspaceShell.tsx"),
    "utf8"
  );
  assert.match(shellSrc, /AbortController/);
  assert.match(shellSrc, /\.catch\(\(\) => null\)/);
  assert.match(shellSrc, /<SourcesPane[\s\S]*onPinNote=/);
  assert.match(shellSrc, /buildExploreRequestBody/);
  assert.match(shellSrc, /selectedSources/);
  assert.match(shellSrc, /Exportar \.md/);
  assert.match(shellSrc, /StudioPane/);

  const demoBadgeMatch = shellSrc.match(/className=\{`([^`]+)`\}[^>]*>\s*\{state\.plano\.modoDemo \? "Modo Demo" : "IA Gemini"\}/);
  assert.ok(demoBadgeMatch, "Selo Modo Demo / IA Gemini deve existir no header");
  assert.equal(demoBadgeMatch[1].includes("hidden"), false);
});
