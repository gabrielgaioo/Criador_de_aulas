import assert from "node:assert/strict";
import test from "node:test";
import {
  auditPlanoPedagogico,
  hasCriticalPedagogyError,
} from "@/domain/enem/pedagogy-audit";
import type { EnemPlanoRedacao } from "@/domain/enem/types";
import { buildDemoPlano } from "@/infrastructure/demo/demo-data";

function buildCleanAiPlano(): EnemPlanoRedacao {
  const base = buildDemoPlano("Invisibilidade do trabalho de cuidado realizado pela mulher no Brasil");
  return {
    ...base,
    tema: "Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil",
    eixoTematico: "Trabalho, Gênero e Proteção Social",
    recorteTematico:
      "Desvalorização econômica e sobrecarga doméstica no trabalho de cuidado não remunerado exercido por mulheres brasileiras.",
    modoDemo: false,
    estruturaEnem: {
      ...base.estruturaEnem,
      introducao: {
        ...base.estruturaEnem.introducao,
        repertorioAbertura: {
          titulo: "Quarto de Despejo",
          tipo: "Literatura/Arte",
          autorOuFonte: "Carolina Maria de Jesus",
          resumo:
            "Diário literário que retrata a sobrecarga feminina entre sustento familiar e trabalho doméstico invisibilizado.",
          comoConectar:
            "Use para ilustrar como o trabalho de cuidado historicamente recai sobre a mulher de forma invisível.",
          indicadoPara: "Introdução",
          precisaVerificacao: false,
        },
      },
      d1: {
        ...base.estruturaEnem.d1,
        titulo: "Subfinanciamento de creches e rede pública de apoio ao cuidado",
        repertorios: [
          {
            titulo: "PNAD Contínua — Outras Formas de Trabalho",
            tipo: "Dados/Atualidades",
            autorOuFonte: "IBGE",
            resumo: "Indicadores mostram a desigualdade de horas dedicadas aos afazeres domésticos e cuidados.",
            comoConectar:
              "Comprova o peso desigual do trabalho de cuidado não remunerado sobre a mulher brasileira.",
            indicadoPara: "D1",
            precisaVerificacao: true,
          },
          {
            titulo: "Consolidação dos direitos trabalhistas e proteção à maternidade",
            tipo: "História",
            autorOuFonte: "História Social do Trabalho no Brasil",
            resumo: "Processo histórico de entrada feminina no mercado sem redistribuição das tarefas domésticas.",
            comoConectar:
              "Explica a dupla jornada e a invisibilidade do trabalho de cuidado feminino.",
            indicadoPara: "D1",
            precisaVerificacao: false,
          },
        ],
      },
      d2: {
        ...base.estruturaEnem.d2,
        titulo: "Naturalização patriarcal da divisão sexual do trabalho doméstico",
        repertorios: [
          {
            titulo: "O Ponto Zero da Revolução",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "Silvia Federici",
            resumo: "Analisa como o trabalho reprodutivo e de cuidado sustenta a economia sem reconhecimento salarial.",
            comoConectar:
              "Sustenta a crítica à invisibilidade do trabalho de cuidado atribuído naturalmente à mulher.",
            indicadoPara: "D2",
            precisaVerificacao: false,
          },
          {
            titulo: "Que Horas Ela Volta?",
            tipo: "Cinema/Cultura Pop",
            autorOuFonte: "Anna Muylaert (2015)",
            resumo: "Longa-metragem brasileiro sobre relações afetivas e precarização do trabalho doméstico.",
            comoConectar:
              "Exemplifica a naturalização social da sobrecarga feminina no trabalho de cuidado.",
            indicadoPara: "D2",
            precisaVerificacao: false,
          },
        ],
      },
    },
  };
}

test("CA-01 (RP-01): auditPlanoPedagogico falha com PROMESSA_DE_NOTA se houver promessa de pontuação ou aprovação", () => {
  const base = buildCleanAiPlano();
  const comPromessa: EnemPlanoRedacao = {
    ...base,
    estruturaEnem: {
      ...base.estruturaEnem,
      introducao: {
        ...base.estruturaEnem.introducao,
        teseSugerida: "Use esta tese para ter nota 1000 garantida no ENEM.",
      },
    },
  };

  const result = auditPlanoPedagogico(comPromessa);
  assert.equal(result.passed, false);
  assert.equal(hasCriticalPedagogyError(result), true);
  const warning = result.warnings.find((w) => w.code === "PROMESSA_DE_NOTA");
  assert.equal(warning?.severity, "error");
  assert.equal(warning?.section, "introducao");
});

test("RP-03: auditPlanoPedagogico emite ESTRUTURA_INCOMPLETA (error) quando modoDemo=false viola mínimos estruturais", () => {
  const base = buildCleanAiPlano();

  const cases: Array<{ label: string; mutate: (p: EnemPlanoRedacao) => EnemPlanoRedacao }> = [
    {
      label: "menos de 3 palavras-chave",
      mutate: (p) => ({ ...p, palavrasChave: p.palavrasChave.slice(0, 2) }),
    },
    {
      label: "menos de 4 conceitos",
      mutate: (p) => ({ ...p, conceitos: p.conceitos.slice(0, 3) }),
    },
    {
      label: "menos de 2 argumentos em D1",
      mutate: (p) => ({
        ...p,
        estruturaEnem: {
          ...p.estruturaEnem,
          d1: { ...p.estruturaEnem.d1, argumentos: p.estruturaEnem.d1.argumentos.slice(0, 1) },
        },
      }),
    },
    {
      label: "menos de 2 repertórios em D1",
      mutate: (p) => ({
        ...p,
        estruturaEnem: {
          ...p.estruturaEnem,
          d1: { ...p.estruturaEnem.d1, repertorios: p.estruturaEnem.d1.repertorios.slice(0, 1) },
        },
      }),
    },
    {
      label: "menos de 2 argumentos em D2",
      mutate: (p) => ({
        ...p,
        estruturaEnem: {
          ...p.estruturaEnem,
          d2: { ...p.estruturaEnem.d2, argumentos: p.estruturaEnem.d2.argumentos.slice(0, 1) },
        },
      }),
    },
    {
      label: "menos de 2 repertórios em D2",
      mutate: (p) => ({
        ...p,
        estruturaEnem: {
          ...p.estruturaEnem,
          d2: { ...p.estruturaEnem.d2, repertorios: p.estruturaEnem.d2.repertorios.slice(0, 1) },
        },
      }),
    },
    {
      label: "menos de 2 propostas na Conclusão",
      mutate: (p) => ({
        ...p,
        estruturaEnem: {
          ...p.estruturaEnem,
          conclusao: {
            ...p.estruturaEnem.conclusao,
            propostasIntervencao: p.estruturaEnem.conclusao.propostasIntervencao.slice(0, 1),
          },
        },
      }),
    },
  ];

  for (const testCase of cases) {
    const result = auditPlanoPedagogico(testCase.mutate(base));
    assert.equal(result.passed, false, `Deveria reprovar para: ${testCase.label}`);
    assert.equal(
      result.warnings.some((w) => w.code === "ESTRUTURA_INCOMPLETA" && w.severity === "error"),
      true,
      `Deveria emitir ESTRUTURA_INCOMPLETA (error) para: ${testCase.label}`
    );
  }
});

test("CA-03 (RP-04): auditPlanoPedagogico reprova excesso de coringas e alerta baixa variedade de repertório", () => {
  const base = buildCleanAiPlano();
  const comCoringas: EnemPlanoRedacao = {
    ...base,
    estruturaEnem: {
      ...base.estruturaEnem,
      introducao: {
        ...base.estruturaEnem.introducao,
        repertorioAbertura: {
          titulo: "Constituição Federal de 1988",
          tipo: "Filosofia/Sociologia",
          autorOuFonte: "CF/88",
          resumo: "Carta Magna cidadã.",
          comoConectar: "Conecta a cidadania ao cuidado da mulher.",
          indicadoPara: "Introdução",
          precisaVerificacao: true,
        },
      },
      d1: {
        ...base.estruturaEnem.d1,
        repertorios: [
          {
            titulo: "Modernidade Líquida",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "Zygmunt Bauman",
            resumo: "Relações frágeis e instituições zumbis.",
            comoConectar: "Associa ao cuidado da mulher no Brasil.",
            indicadoPara: "D1",
            precisaVerificacao: false,
          },
          {
            titulo: "Utopia",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "Thomas More",
            resumo: "Sociedade ideal distante da realidade.",
            comoConectar: "Compara a utopia com a realidade do cuidado da mulher.",
            indicadoPara: "D1",
            precisaVerificacao: false,
          },
        ],
      },
      d2: {
        ...base.estruturaEnem.d2,
        repertorios: [
          {
            titulo: "1984",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "George Orwell",
            resumo: "Controle social na ficção.",
            comoConectar: "Relaciona ao cuidado da mulher.",
            indicadoPara: "D2",
            precisaVerificacao: false,
          },
          {
            titulo: "Cidadão de Papel",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "Gilberto Dimenstein",
            resumo: "Direitos no papel que não se efetivam.",
            comoConectar: "Relaciona ao trabalho de cuidado da mulher.",
            indicadoPara: "D2",
            precisaVerificacao: false,
          },
        ],
      },
    },
  };

  const result = auditPlanoPedagogico(comCoringas);
  assert.equal(result.passed, false);
  assert.equal(
    result.warnings.some((w) => w.code === "EXCESSO_REPERTORIO_CORINGA" && w.severity === "error"),
    true
  );
  assert.equal(
    result.warnings.some((w) => w.code === "BAIXA_VARIEDADE_REPERTORIO" && w.severity === "warning"),
    true
  );
});

test("RP-04: único repertório coringa sem termos do tema em comoConectar gera erro EXCESSO_REPERTORIO_CORINGA", () => {
  const base = buildCleanAiPlano();
  const coringaDesconectado: EnemPlanoRedacao = {
    ...base,
    estruturaEnem: {
      ...base.estruturaEnem,
      d1: {
        ...base.estruturaEnem.d1,
        repertorios: [
          {
            titulo: "Modernidade Líquida",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "Zygmunt Bauman",
            resumo: "Analisa a fragilidade dos laços e das instituições contemporâneas.",
            comoConectar: "Evidencia a fragilidade institucional na contemporaneidade.",
            indicadoPara: "D1",
            precisaVerificacao: false,
          },
          base.estruturaEnem.d1.repertorios[1],
        ],
      },
    },
  };

  const result = auditPlanoPedagogico(coringaDesconectado);
  assert.equal(result.passed, false);
  const warning = result.warnings.find(
    (w) => w.code === "EXCESSO_REPERTORIO_CORINGA" && w.severity === "error"
  );
  assert.ok(warning);
  assert.equal(warning.section, "d1");
});

test("CA-04 (RP-05): auditPlanoPedagogico reprova títulos repetidos, par genérico e causa igual à consequência em D1/D2", () => {
  const base = buildCleanAiPlano();

  const titulosRepetidos: EnemPlanoRedacao = {
    ...base,
    estruturaEnem: {
      ...base.estruturaEnem,
      d1: { ...base.estruturaEnem.d1, titulo: "Desigualdade no trabalho de cuidado" },
      d2: { ...base.estruturaEnem.d2, titulo: "D2: Desigualdade no trabalho de cuidado" },
    },
  };
  const resRepetido = auditPlanoPedagogico(titulosRepetidos);
  assert.equal(resRepetido.passed, false);
  assert.equal(
    resRepetido.warnings.some((w) => w.code === "D1_D2_GENERICOS_OU_REPETIDOS"),
    true
  );

  const parGenerico: EnemPlanoRedacao = {
    ...base,
    estruturaEnem: {
      ...base.estruturaEnem,
      d1: { ...base.estruturaEnem.d1, titulo: "Omissão estatal" },
      d2: { ...base.estruturaEnem.d2, titulo: "Negligência sociocultural" },
    },
  };
  const resGenerico = auditPlanoPedagogico(parGenerico);
  assert.equal(resGenerico.passed, false);
  assert.equal(
    resGenerico.warnings.some((w) => w.code === "D1_D2_GENERICOS_OU_REPETIDOS"),
    true
  );

  const causaIgualConsequencia: EnemPlanoRedacao = {
    ...base,
    estruturaEnem: {
      ...base.estruturaEnem,
      d2: {
        ...base.estruturaEnem.d2,
        argumentos: base.estruturaEnem.d2.argumentos.map((arg, idx) =>
          idx === 0
            ? {
                ...arg,
                causa: "Sobrecarga doméstica feminina sem apoio estatal",
                consequencia: "  sobrecarga doméstica feminina sem apoio estatal ",
              }
            : arg
        ),
      },
    },
  };
  const resCausa = auditPlanoPedagogico(causaIgualConsequencia);
  assert.equal(resCausa.passed, false);
  const causaWarning = resCausa.warnings.find(
    (w) => w.code === "D1_D2_GENERICOS_OU_REPETIDOS" && w.section === "d2"
  );
  assert.ok(causaWarning);
  assert.equal(causaWarning.severity, "error");
});

test("Acúmulo completo sem return precoce emite múltiplos erros no mesmo resultado", () => {
  const base = buildCleanAiPlano();
  const multiErrorPlano: EnemPlanoRedacao = {
    ...base,
    estruturaEnem: {
      ...base.estruturaEnem,
      introducao: {
        ...base.estruturaEnem.introducao,
        teseSugerida: "Com esta tese você vai gabaritar a redação.",
      },
      d1: {
        ...base.estruturaEnem.d1,
        titulo: "Precarização do cuidado feminino",
        argumentos: base.estruturaEnem.d1.argumentos.map((arg, idx) =>
          idx === 0
            ? {
                ...arg,
                causa: "Falta de creches públicas",
                consequencia: "Falta de creches públicas",
              }
            : arg
        ),
      },
      d2: {
        ...base.estruturaEnem.d2,
        titulo: "D2: Precarização do cuidado feminino",
      },
      conclusao: {
        ...base.estruturaEnem.conclusao,
        retomadaTese: "Retome a tese para ter nota 1000 garantida no ENEM.",
      },
    },
  };

  const result = auditPlanoPedagogico(multiErrorPlano);
  assert.equal(result.passed, false);

  const promiseErrors = result.warnings.filter((w) => w.code === "PROMESSA_DE_NOTA");
  assert.equal(promiseErrors.length, 2);
  assert.deepEqual(
    promiseErrors.map((w) => w.section),
    ["introducao", "conclusao"]
  );

  const d1d2Errors = result.warnings.filter((w) => w.code === "D1_D2_GENERICOS_OU_REPETIDOS");
  assert.equal(d1d2Errors.length, 2);
  assert.equal(d1d2Errors.some((w) => w.section === "d2"), true);
  assert.equal(d1d2Errors.some((w) => w.section === "d1"), true);
});

test("modoDemo=true tolera ESTRUTURA_INCOMPLETA e excesso de coringas; hasCriticalPedagogyError só é true com PROMESSA_DE_NOTA", () => {
  const demo = buildDemoPlano("Saúde mental entre jovens no Brasil");
  const demoAudit = auditPlanoPedagogico(demo);
  assert.equal(demoAudit.passed, true);
  assert.equal(hasCriticalPedagogyError(demoAudit), false);

  const demoIncompletoComCoringas: EnemPlanoRedacao = {
    ...demo,
    modoDemo: true,
    palavrasChave: demo.palavrasChave.slice(0, 2),
    conceitos: demo.conceitos.slice(0, 1),
    estruturaEnem: {
      ...demo.estruturaEnem,
      introducao: {
        ...demo.estruturaEnem.introducao,
        repertorioAbertura: {
          titulo: "Constituição Federal de 1988",
          tipo: "Legislação",
          autorOuFonte: "CF/88",
          resumo: "Carta Magna",
          comoConectar: "Texto genérico sem o tema.",
          indicadoPara: "Introdução",
        },
      },
      d1: {
        ...demo.estruturaEnem.d1,
        argumentos: demo.estruturaEnem.d1.argumentos.slice(0, 1),
        repertorios: [
          {
            titulo: "Modernidade Líquida",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "Zygmunt Bauman",
            resumo: "Laços frágeis",
            comoConectar: "Texto genérico.",
            indicadoPara: "D1",
          },
        ],
      },
      conclusao: {
        ...demo.estruturaEnem.conclusao,
        propostasIntervencao: demo.estruturaEnem.conclusao.propostasIntervencao.slice(0, 1),
      },
    },
  };

  const demoTolerantResult = auditPlanoPedagogico(demoIncompletoComCoringas);
  assert.equal(
    demoTolerantResult.warnings.some((w) => w.code === "ESTRUTURA_INCOMPLETA"),
    false
  );
  assert.equal(
    demoTolerantResult.warnings.some((w) => w.code === "EXCESSO_REPERTORIO_CORINGA"),
    false
  );
  assert.equal(demoTolerantResult.passed, true);
  assert.equal(hasCriticalPedagogyError(demoTolerantResult), false);

  const clean = buildCleanAiPlano();
  const nonCriticalErrorOnly = auditPlanoPedagogico({
    ...clean,
    estruturaEnem: {
      ...clean.estruturaEnem,
      d1: { ...clean.estruturaEnem.d1, titulo: "Omissão estatal" },
      d2: { ...clean.estruturaEnem.d2, titulo: "Negligência sociocultural" },
    },
  });
  assert.equal(nonCriticalErrorOnly.passed, false);
  assert.equal(hasCriticalPedagogyError(nonCriticalErrorOnly), false);
});

test("CA-05 e RP-06: plano temático específico passa sem erros e alerta conexão fraca ou C5 superficial", () => {
  const clean = buildCleanAiPlano();
  const cleanResult = auditPlanoPedagogico(clean);
  assert.equal(cleanResult.passed, true);
  assert.equal(cleanResult.warnings.filter((w) => w.severity === "error").length, 0);

  const withSoftWarnings: EnemPlanoRedacao = {
    ...clean,
    estruturaEnem: {
      ...clean.estruturaEnem,
      d2: {
        ...clean.estruturaEnem.d2,
        repertorios: [
          {
            ...clean.estruturaEnem.d2.repertorios[0],
            comoConectar: "Reforça a reflexão filosófica no segundo parágrafo.",
          },
          clean.estruturaEnem.d2.repertorios[1],
        ],
      },
      conclusao: {
        ...clean.estruturaEnem.conclusao,
        propostasIntervencao: clean.estruturaEnem.conclusao.propostasIntervencao.map(
          (prop, idx) => (idx === 0 ? { ...prop, detalhamento: "etc" } : prop)
        ),
      },
    },
  };

  const softResult = auditPlanoPedagogico(withSoftWarnings);
  assert.equal(softResult.passed, true);
  assert.equal(
    softResult.warnings.some(
      (w) => w.code === "REPERTORIO_SEM_CONEXAO_TEMATICA" && w.severity === "warning"
    ),
    true
  );
  assert.equal(
    softResult.warnings.some((w) => w.code === "C5_ELEMENTO_SUPERFICIAL" && w.severity === "warning"),
    true
  );
});
