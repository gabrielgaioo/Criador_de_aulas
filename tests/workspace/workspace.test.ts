import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import type { EnemSectionId } from "@/domain/enem/types";
import { parseClientPlanoPayload, parseExplorarRequest } from "@/domain/enem/validation";
import { buildGroundedReply } from "@/domain/notebook/assistant";
import { copyTextSafely } from "@/features/workspace/clipboard";
import {
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  persistTheme,
  readStoredTheme,
  toggleThemeMode,
} from "@/features/workspace/theme";
import {
  STRUCTURE_BLOCKS,
  buildExploreRequestBody,
  initialWorkspaceState,
  workspaceReducer,
} from "@/features/workspace/workspace-reducer";
import { buildDemoPlano } from "@/infrastructure/demo/demo-data";

test("workspaceReducer transita de idle -> loading -> ready e gerencia fontes", () => {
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

  const toggled = workspaceReducer(ready, {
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

test("CA-17: UPDATE_PLANO mantém cadernos salvos e mapaMental sincronizados", () => {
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

test("CA-21: copyTextSafely retorna false sem lançar exceção em ambiente Node sem DOM/clipboard", async () => {
  const copied = await copyTextSafely("texto");
  assert.equal(copied, false);
});

test("CA-22: UI remove imagens, PDF órfão, Exportar .md, Notas/StudioPane e @media print; WorkspaceShell integra AbortController, guardas e selo Modo Demo visível", () => {
  const root = process.cwd();
  assert.equal(
    fs.existsSync(
      path.join(root, "src", "features", "workspace", "components", "PrintableLessonView.tsx")
    ),
    false
  );
  assert.equal(
    fs.existsSync(
      path.join(root, "src", "features", "workspace", "components", "StudioPane.tsx")
    ),
    false
  );
  assert.equal(
    fs.existsSync(path.join(root, "src", "domain", "enem", "export.ts")),
    false
  );

  const repertoriosSrc = fs.readFileSync(
    path.join(root, "src", "features", "workspace", "components", "RepertoriosHub.tsx"),
    "utf8"
  );
  assert.equal(repertoriosSrc.includes("ImagensSection"), false);

  const globalsCss = fs.readFileSync(path.join(root, "src", "app", "globals.css"), "utf8");
  assert.equal(globalsCss.includes("@media print"), false);

  const shellSrc = fs.readFileSync(
    path.join(root, "src", "features", "workspace", "WorkspaceShell.tsx"),
    "utf8"
  );
  assert.match(shellSrc, /AbortController/);
  assert.match(shellSrc, /\.catch\(\(\) => null\)/);
  assert.match(shellSrc, /buildExploreRequestBody/);
  assert.match(shellSrc, /selectedSources/);
  assert.equal(shellSrc.includes("Exportar .md"), false);
  assert.equal(shellSrc.includes("StudioPane"), false);
  assert.equal(shellSrc.includes("onPinNote"), false);
  assert.equal(shellSrc.includes(">Notas"), false);

  const demoBadgeMatch = shellSrc.match(/className=\{`([^`]+)`\}[^>]*>\s*\{state\.plano\.modoDemo \? "Modo Demo" : "IA Gemini"\}/);
  assert.ok(demoBadgeMatch, "Selo Modo Demo / IA Gemini deve existir no header");
  assert.equal(demoBadgeMatch[1].includes("hidden"), false);
});

test("CA-23: STRUCTURE_BLOCKS tem 5 blocos, GENERATION_SUCCESS e OPEN_NOTEBOOK iniciam em palavras-chave e FOCUS_SECTION navega entre todos os blocos", () => {
  assert.deepEqual(STRUCTURE_BLOCKS, [
    "palavras-chave",
    "introducao",
    "d1",
    "d2",
    "conclusao",
  ]);

  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const loading = workspaceReducer(initialWorkspaceState, {
    type: "START_GENERATION",
    tema: plano.tema,
  });
  const ready = workspaceReducer(loading, { type: "GENERATION_SUCCESS", plano });
  assert.equal(ready.kind, "ready");
  if (ready.kind !== "ready") return;
  assert.equal(ready.focusedSection, "palavras-chave");

  const inMapView = workspaceReducer(ready, { type: "SET_CANVAS_VIEW", view: "mapa" });
  const mindMapTargets: EnemSectionId[] = ["introducao", "d1", "d2", "conclusao"];
  let current = inMapView;

  for (const section of mindMapTargets) {
    current = workspaceReducer(current, { type: "FOCUS_SECTION", section });
    assert.equal(current.kind, "ready");
    if (current.kind !== "ready") return;
    assert.equal(current.canvasView, "estrutura");
    assert.equal(current.focusedSection, section);
  }

  const backToKeywords = workspaceReducer(current, {
    type: "FOCUS_SECTION",
    section: "palavras-chave",
  });
  assert.equal(backToKeywords.kind, "ready");
  if (backToKeywords.kind !== "ready") return;
  assert.equal(backToKeywords.focusedSection, "palavras-chave");

  const atHome = workspaceReducer(current, { type: "GO_HOME" });
  const reopened = workspaceReducer(atHome, {
    type: "OPEN_NOTEBOOK",
    notebookId: ready.activeNotebookId,
  });
  assert.equal(reopened.kind, "ready");
  if (reopened.kind !== "ready") return;
  assert.equal(reopened.focusedSection, "palavras-chave");
});

test("CA-24: Tema Dark padrão, alternância Light persistente e identidade EasyClasses", () => {
  assert.equal(THEME_STORAGE_KEY, "easyclasses:theme");
  assert.equal(readStoredTheme(), "dark");
  assert.equal(toggleThemeMode("dark"), "light");
  assert.equal(toggleThemeMode("light"), "dark");

  assert.doesNotThrow(() => {
    persistTheme("light");
    applyThemeToDocument("light");
  });

  const root = process.cwd();
  const brandFiles = [
    path.join(root, "src", "app", "layout.tsx"),
    path.join(root, "src", "features", "home", "HomeView.tsx"),
    path.join(root, "src", "features", "workspace", "WorkspaceShell.tsx"),
  ];

  for (const filePath of brandFiles) {
    const content = fs.readFileSync(filePath, "utf8");
    assert.equal(content.includes("EasyClasses"), true, `${filePath} deve conter EasyClasses`);
    assert.equal(
      /aula prof isa/i.test(content),
      false,
      `${filePath} não deve conter Aula prof isa`
    );
  }
});

test("CA-25: UPDATE_PLANO sincroniza selectedKeywords ao adicionar, nomear, renomear e remover palavras-chave e EnemStructureView expõe botão + em isEditing", () => {
  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const baseCount = plano.palavrasChave.length;
  const loading = workspaceReducer(initialWorkspaceState, {
    type: "START_GENERATION",
    tema: plano.tema,
  });
  const ready = workspaceReducer(loading, { type: "GENERATION_SUCCESS", plano });
  assert.equal(ready.kind, "ready");
  if (ready.kind !== "ready") return;

  const afterAddEmpty = workspaceReducer(ready, {
    type: "UPDATE_PLANO",
    plano: {
      ...ready.plano,
      palavrasChave: [
        ...ready.plano.palavrasChave,
        { termo: "", categoria: "Eixo Temático", sinonimos: [], comoUsar: "" },
      ],
    },
  });
  assert.equal(afterAddEmpty.kind, "ready");
  if (afterAddEmpty.kind !== "ready") return;
  assert.equal(afterAddEmpty.selectedKeywords.includes(""), false);
  assert.deepEqual(afterAddEmpty.selectedKeywords, ready.selectedKeywords);
  assert.equal(afterAddEmpty.notebooks[0].plano.palavrasChave.length, baseCount + 1);

  const afterName = workspaceReducer(afterAddEmpty, {
    type: "UPDATE_PLANO",
    plano: {
      ...afterAddEmpty.plano,
      palavrasChave: afterAddEmpty.plano.palavrasChave.map((kw, idx) =>
        idx === baseCount ? { ...kw, termo: "Autonomia" } : kw
      ),
    },
  });
  assert.equal(afterName.kind, "ready");
  if (afterName.kind !== "ready") return;
  assert.equal(afterName.selectedKeywords.includes("Autonomia"), true);
  assert.equal(afterName.selectedKeywords.length, baseCount + 1);

  const afterRename = workspaceReducer(afterName, {
    type: "UPDATE_PLANO",
    plano: {
      ...afterName.plano,
      palavrasChave: afterName.plano.palavrasChave.map((kw, idx) =>
        idx === baseCount ? { ...kw, termo: "Autonomia Juvenil" } : kw
      ),
    },
  });
  assert.equal(afterRename.kind, "ready");
  if (afterRename.kind !== "ready") return;
  assert.equal(afterRename.selectedKeywords.includes("Autonomia"), false);
  assert.equal(afterRename.selectedKeywords.includes("Autonomia Juvenil"), true);

  const afterRemove = workspaceReducer(afterRename, {
    type: "UPDATE_PLANO",
    plano: {
      ...afterRename.plano,
      palavrasChave: afterRename.plano.palavrasChave.slice(0, baseCount),
    },
  });
  assert.equal(afterRemove.kind, "ready");
  if (afterRemove.kind !== "ready") return;
  assert.equal(afterRemove.selectedKeywords.includes("Autonomia Juvenil"), false);
  assert.deepEqual(afterRemove.selectedKeywords, ready.selectedKeywords);
  assert.equal(afterRemove.notebooks[0].plano.palavrasChave.length, baseCount);

  const afterAddNamed = workspaceReducer(ready, {
    type: "UPDATE_PLANO",
    plano: {
      ...ready.plano,
      palavrasChave: [
        ...ready.plano.palavrasChave,
        {
          termo: "Letramento Digital",
          categoria: "Ação",
          sinonimos: [
            "Fluência digital",
            "Competência midiática",
            "Alfabetização tecnológica",
          ],
          comoUsar: "Aplicar na proposta de intervenção.",
        },
      ],
    },
  });
  assert.equal(afterAddNamed.kind, "ready");
  if (afterAddNamed.kind !== "ready") return;
  assert.equal(afterAddNamed.selectedKeywords.includes("Letramento Digital"), true);
  assert.equal(afterAddNamed.selectedKeywords.length, baseCount + 1);

  const structureViewSrc = fs.readFileSync(
    path.join(
      process.cwd(),
      "src",
      "features",
      "workspace",
      "components",
      "EnemStructureView.tsx"
    ),
    "utf8"
  );
  assert.match(
    structureViewSrc,
    /\{isEditing\s*&&\s*\(\s*<button\b(?:(?!<\/button>)[\s\S])*?aria-label="Adicionar palavra-chave"/
  );
});

test("CA-27: buildDemoPlano extrai palavras literais do título com 3 sinônimos e EnemStructureView renderiza e edita Sinônimos", () => {
  const plano = buildDemoPlano("Desafios para o combate à pobreza menstrual no Brasil");
  assert.deepEqual(
    plano.palavrasChave.map((k) => k.termo),
    ["Desafios", "Combate", "Pobreza menstrual", "Brasil"]
  );
  for (const kw of plano.palavrasChave) {
    assert.equal(kw.sinonimos.length, 3, `${kw.termo} deve ter 3 sinônimos`);
    assert.equal(
      kw.sinonimos.every((s) => s.trim().length > 0),
      true,
      `Sinônimos de ${kw.termo} devem ser não vazios`
    );
  }

  const structureViewSrc = fs.readFileSync(
    path.join(
      process.cwd(),
      "src",
      "features",
      "workspace",
      "components",
      "EnemStructureView.tsx"
    ),
    "utf8"
  );
  assert.match(structureViewSrc, /selected\.kw\.sinonimos\s*\?\?\s*\[\]/);
  assert.match(structureViewSrc, /<FieldLabel[^>]*>Sinônimos<\/FieldLabel>/);
  assert.match(structureViewSrc, /Sinônimo \$\{synIdx \+ 1\} da palavra-chave/);
  assert.match(structureViewSrc, /updateSynonym\(/);
});
