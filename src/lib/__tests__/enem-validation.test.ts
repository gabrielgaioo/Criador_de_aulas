import assert from "node:assert/strict";
import test from "node:test";
import { buildDemoPlano } from "../demo-data";
import { formatMarkdownExport } from "../enem-export";
import { parseAiPlanoPayload, parseGerarRequest } from "../enem-validation";

test("parseGerarRequest rejeita temas vazios, curtos ou excessivamente longos", () => {
  assert.equal(parseGerarRequest(null).ok, false);
  assert.equal(parseGerarRequest({}).ok, false);
  assert.equal(parseGerarRequest({ tema: "abc" }).ok, false);
  assert.equal(parseGerarRequest({ tema: "a".repeat(261) }).ok, false);
});

test("parseGerarRequest aceita e faz trim de tema válido", () => {
  const result = parseGerarRequest({ tema: "  Saúde mental entre jovens no Brasil  " });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.tema, "Saúde mental entre jovens no Brasil");
  }
});

test("parseAiPlanoPayload valida estrutura completa e marca verificação em dados/legislação", () => {
  const demo = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const rawPayload = {
    ...demo,
    estruturaEnem: {
      ...demo.estruturaEnem,
      d1: {
        ...demo.estruturaEnem.d1,
        repertorios: demo.estruturaEnem.d1.repertorios.map((r) => ({
          ...r,
          precisaVerificacao: undefined,
        })),
      },
    },
  };

  const parsed = parseAiPlanoPayload(rawPayload, demo.tema);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.value.tema, demo.tema);
    const dadosRep = parsed.value.estruturaEnem.d1.repertorios.find(
      (r) => r.tipo === "Dados/Atualidades"
    );
    assert.equal(dadosRep?.precisaVerificacao, true);
  }
});

test("parseAiPlanoPayload rejeita payload malformado ou sem estruturaEnem", () => {
  assert.equal(parseAiPlanoPayload("texto solto", "Tema teste").ok, false);
  assert.equal(
    parseAiPlanoPayload({ eixoTematico: "Educação", recorteTematico: "Recorte" }, "Tema teste").ok,
    false
  );
});

test("buildDemoPlano respeita diretrizes pedagógicas sem promessa de nota", () => {
  const plano = buildDemoPlano("Inteligência artificial na educação brasileira");
  const serialized = JSON.stringify(plano).toLowerCase();
  assert.equal(serialized.includes("garantir nota"), false);
  assert.equal(serialized.includes("200 pontos"), false);
  assert.equal(
    plano.estruturaEnem.d1.repertorios.some((r) => r.precisaVerificacao === true),
    true
  );
});

test("formatMarkdownExport reflete alterações editadas pela professora", () => {
  const plano = buildDemoPlano("Desafios da mobilidade urbana no Brasil");
  const editado = {
    ...plano,
    estruturaEnem: {
      ...plano.estruturaEnem,
      introducao: {
        ...plano.estruturaEnem.introducao,
        teseSugerida: "Tese customizada pela professora em sala.",
      },
    },
  };

  const md = formatMarkdownExport(editado);
  assert.match(md, /# Redação ENEM: Desafios da mobilidade urbana no Brasil/);
  assert.match(md, /Tese customizada pela professora em sala\./);
});
