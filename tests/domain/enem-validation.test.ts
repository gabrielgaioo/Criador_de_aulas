import assert from "node:assert/strict";
import test from "node:test";
import { formatMarkdownExport } from "@/domain/enem/export";
import { deriveMindMap } from "@/domain/enem/mind-map";
import {
  parseAiPlanoPayload,
  parseClientPlanoPayload,
  parseExplorarRequest,
  parseGerarRequest,
} from "@/domain/enem/validation";
import { buildDemoPlano } from "@/infrastructure/demo/demo-data";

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

test("CA-02: parseAiPlanoPayload força precisaVerificacao=true mesmo quando IA envia false", () => {
  const base = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const rawPayload = {
    ...base,
    estruturaEnem: {
      ...base.estruturaEnem,
      introducao: {
        ...base.estruturaEnem.introducao,
        repertorioAbertura: {
          titulo: "Levantamento do IBGE sobre juventude",
          tipo: "Filosofia/Sociologia",
          autorOuFonte: "IBGE",
          resumo: "Aponta que 38% dos estudantes relatam sobrecarga emocional.",
          comoConectar: "Conecta os dados à saúde mental dos jovens.",
          indicadoPara: "Introdução",
          precisaVerificacao: false,
        },
      },
      d1: {
        ...base.estruturaEnem.d1,
        repertorios: [
          {
            titulo: "Estatuto da Juventude",
            tipo: "Legislação",
            autorOuFonte: "Lei nº 12.852/2013",
            resumo: "Art. 19 assegura políticas públicas de saúde juvenil.",
            comoConectar: "Relaciona o direito legal à saúde mental dos jovens.",
            indicadoPara: "D1",
            precisaVerificacao: false,
          },
          {
            titulo: "Panorama OMS",
            tipo: "Dados/Atualidades",
            autorOuFonte: "OMS",
            resumo: "Estudo global sobre transtornos ansiosos.",
            comoConectar: "Mostra a urgência da atenção à saúde mental juvenil.",
            indicadoPara: "D1",
          },
        ],
      },
      d2: {
        ...base.estruturaEnem.d2,
        repertorios: [
          {
            titulo: "Norma regulamentadora",
            tipo: "História",
            autorOuFonte: "Decreto Federal",
            resumo: "Artigo que trata da proteção escolar.",
            comoConectar: "Contexto histórico da saúde mental na escola.",
            indicadoPara: "D2",
            precisaVerificacao: false,
          },
          base.estruturaEnem.d2.repertorios[1],
        ],
      },
    },
  };

  const parsed = parseAiPlanoPayload(rawPayload, base.tema);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.value.estruturaEnem.introducao.repertorioAbertura.precisaVerificacao, true);
    assert.equal(parsed.value.estruturaEnem.d1.repertorios[0].precisaVerificacao, true);
    assert.equal(parsed.value.estruturaEnem.d1.repertorios[1].precisaVerificacao, true);
    assert.equal(parsed.value.estruturaEnem.d2.repertorios[0].precisaVerificacao, true);
  }
});

test("CA-06: parseExplorarRequest aceita payloads com e sem selectedSources e sanitiza arrays", () => {
  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");

  const legacy = parseExplorarRequest({ pergunta: "Qual é a tese?", plano });
  assert.equal(legacy.ok, true);
  if (legacy.ok) {
    assert.equal(legacy.value.selectedSources, undefined);
  }

  const withSources = parseExplorarRequest({
    pergunta: "Explique as palavras-chave",
    plano,
    selectedSources: {
      keywords: [" Hiperconectividade ", "hiperconectividade", "", 123, "RAPS"],
      concepts: ["Sociedade do Cansaço", "Estigma Social", "estigma social"],
    },
  });
  assert.equal(withSources.ok, true);
  if (withSources.ok) {
    assert.deepEqual(withSources.value.selectedSources, {
      keywords: ["Hiperconectividade", "RAPS"],
      concepts: ["Sociedade do Cansaço", "Estigma Social"],
    });
  }

  const invalidSources = parseExplorarRequest({
    pergunta: "Explique as palavras-chave",
    plano,
    selectedSources: "invalido",
  });
  assert.equal(invalidSources.ok, false);
});

test("CA-08: formatMarkdownExport inclui banner modoDemo, repertórios D1/D2, [Verificar fonte] e 5 elementos da C5", () => {
  const demo = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const mdDemo = formatMarkdownExport(demo);

  assert.match(mdDemo, /Gerado em Modo Demonstração/);
  assert.match(mdDemo, /### Repertórios/);
  assert.match(mdDemo, /Lei nº 13\.935\/2019/);
  assert.match(mdDemo, /\[Verificar fonte\]/);
  assert.match(mdDemo, /- \*\*Agente:\*\*/);
  assert.match(mdDemo, /- \*\*Ação:\*\*/);
  assert.match(mdDemo, /- \*\*Meio\/Modo:\*\*/);
  assert.match(mdDemo, /- \*\*Efeito\/Finalidade:\*\*/);
  assert.match(mdDemo, /- \*\*Detalhamento:\*\*/);

  const mdReal = formatMarkdownExport({ ...demo, modoDemo: false });
  assert.equal(mdReal.includes("Gerado em Modo Demonstração"), false);
});

test("B-01 e M-04: parseClientPlanoPayload aceita rascunho editável vazio, preserva precisaVerificacao e assume modoDemo em legados", () => {
  const base = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const { modoDemo: _omitido, ...legacyRaw } = {
    ...base,
    estruturaEnem: {
      ...base.estruturaEnem,
      d1: {
        ...base.estruturaEnem.d1,
        titulo: "",
        repertorios: base.estruturaEnem.d1.repertorios.map((r, idx) =>
          idx === 0 ? { ...r, resumo: "", precisaVerificacao: false } : r
        ),
      },
      conclusao: {
        ...base.estruturaEnem.conclusao,
        propostasIntervencao: base.estruturaEnem.conclusao.propostasIntervencao.map((p, idx) =>
          idx === 0 ? { ...p, agente: "" } : p
        ),
      },
    },
  };

  void _omitido;
  const parsedClient = parseClientPlanoPayload(legacyRaw);
  assert.equal(parsedClient.ok, true);
  if (parsedClient.ok) {
    assert.equal(parsedClient.value.modoDemo, true);
    assert.equal(parsedClient.value.estruturaEnem.d1.titulo, "");
    assert.equal(parsedClient.value.estruturaEnem.d1.repertorios[0].resumo, "");
    assert.equal(parsedClient.value.estruturaEnem.d1.repertorios[0].precisaVerificacao, false);
    assert.equal(
      parsedClient.value.estruturaEnem.conclusao.propostasIntervencao[0].agente,
      ""
    );
  }

  const exploreWithDraft = parseExplorarRequest({
    pergunta: "Como melhorar o D1?",
    plano: legacyRaw,
  });
  assert.equal(exploreWithDraft.ok, true);

  assert.equal(parseClientPlanoPayload({ ...legacyRaw, tema: "" }).ok, false);
});

test("M-04: buildDemoPlano marca precisaVerificacao=true em todos os repertórios de Legislação e Dados/Atualidades", () => {
  const temas = [
    "Saúde mental entre jovens no Brasil",
    "Os impactos da inteligência artificial na educação brasileira",
    "Desafios da mobilidade urbana no Brasil",
  ];

  for (const tema of temas) {
    const plano = buildDemoPlano(tema);
    const reps = [
      plano.estruturaEnem.introducao.repertorioAbertura,
      ...plano.estruturaEnem.d1.repertorios,
      ...plano.estruturaEnem.d2.repertorios,
    ];
    for (const rep of reps) {
      if (rep.tipo === "Legislação" || rep.tipo === "Dados/Atualidades") {
        assert.equal(
          rep.precisaVerificacao,
          true,
          `Esperado precisaVerificacao=true em "${rep.titulo}" (${tema})`
        );
      }
    }
  }
});

test("M-01: deriveMindMap gera árvore determinística de 4 ramos com fallbacks seguros", () => {
  const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const map = deriveMindMap(plano.tema, plano.estruturaEnem);

  assert.equal(map.id, "root");
  assert.equal(map.children?.length, 4);
  assert.deepEqual(
    map.children?.map((c) => c.id),
    ["intro", "d1", "d2", "conc"]
  );
  assert.equal(map.children?.[1].children?.[0].label, plano.estruturaEnem.d1.titulo);

  const emptyDraftMap = deriveMindMap("", {
    ...plano.estruturaEnem,
    d1: { ...plano.estruturaEnem.d1, titulo: "   " },
  });
  assert.equal(emptyDraftMap.label, "Tema Central ENEM");
  assert.equal(emptyDraftMap.children?.[1].children?.[0].label, "Eixo do D1");
});
