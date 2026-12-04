import type {
  BlocoDesenvolvimento,
  EnemPlanoRedacao,
  Repertorio,
} from "./types";

export type PedagogySeverity = "error" | "warning";

export type PedagogyWarningCode =
  | "PROMESSA_DE_NOTA"
  | "ESTRUTURA_INCOMPLETA"
  | "EXCESSO_REPERTORIO_CORINGA"
  | "D1_D2_GENERICOS_OU_REPETIDOS"
  | "BAIXA_VARIEDADE_REPERTORIO"
  | "REPERTORIO_SEM_CONEXAO_TEMATICA"
  | "C5_ELEMENTO_SUPERFICIAL";

export type PedagogySection = "introducao" | "d1" | "d2" | "conclusao";

export interface PedagogyWarning {
  code: PedagogyWarningCode;
  severity: PedagogySeverity;
  message: string;
  section?: PedagogySection;
}

export interface PedagogyAuditResult {
  passed: boolean;
  warnings: PedagogyWarning[];
}

const FORBIDDEN_SCORE_PROMISES = [
  "garantir nota",
  "nota 1000 garantida",
  "200 pontos garantidos",
  "gabaritar",
  "aprovacao garantida",
] as const;

const CORINGA_MATCHERS: ReadonlyArray<{ label: string; test: (text: string) => boolean }> = [
  {
    label: "Constituição Federal de 1988 / CF/88 / Carta Magna",
    test: (text) =>
      /constituicao\s+(federal\s+)?(de\s+)?1988|\bcf\/?88\b|\bcarta\s+magna\b/.test(text),
  },
  {
    label: "Zygmunt Bauman",
    test: (text) => /\bbauman\b|modernidade\s+liquida|instituicoes?\s+zumbis?/.test(text),
  },
  {
    label: "Gilberto Dimenstein (Cidadão de Papel)",
    test: (text) => /\bdimenstein\b|cidadao\s+de\s+papel/.test(text),
  },
  {
    label: "Thomas More (Utopia)",
    test: (text) =>
      /\bthomas\s+more\b/.test(text) || (/\butopia\b/.test(text) && /\bmore\b/.test(text)),
  },
  {
    label: "George Orwell (1984)",
    test: (text) => /\borwell\b/.test(text) || /\bgeorge\s+orwell\b/.test(text),
  },
  {
    label: "Thomas Hobbes / John Locke (Contrato Social)",
    test: (text) => /\bhobbes\b|\blocke\b|\bcontrato\s+social\b/.test(text),
  },
];

const THEME_STOPWORDS = new Set([
  "para",
  "como",
  "sobre",
  "entre",
  "pelo",
  "pela",
  "pelos",
  "pelas",
  "brasil",
  "brasileiro",
  "brasileira",
  "brasileiros",
  "brasileiras",
  "desafio",
  "desafios",
  "caminho",
  "caminhos",
  "combate",
  "tema",
  "redacao",
  "enem",
  "sociedade",
  "atual",
  "contemporaneo",
  "contemporanea",
  "analise",
  "obstaculos",
  "estruturais",
  "culturais",
  "dificultam",
  "considerando",
  "meio",
  "partir",
  "diante",
  "forma",
  "modo",
  "seja",
  "sido",
  "esta",
  "este",
  "essa",
  "esse",
  "isso",
  "aquele",
  "aquela",
  "todo",
  "toda",
  "todos",
  "todas",
  "muito",
  "mais",
  "menos",
  "ainda",
  "quando",
  "onde",
  "qual",
  "quais",
  "quem",
  "cujo",
  "cuja",
  "cada",
  "outro",
  "outra",
  "outros",
  "outras",
  "mesmo",
  "mesma",
  "atraves",
  "segundo",
]);

const PLACEHOLDER_C5_VALUES = new Set(["n/a", "na", "etc", "sim", "nao", "tbd", "---"]);

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function collectRepertorioTexts(rep: Repertorio): string[] {
  return [rep.titulo, rep.autorOuFonte, rep.resumo, rep.comoConectar];
}

function collectDesenvolvimentoTexts(bloco: BlocoDesenvolvimento): string[] {
  return [
    bloco.titulo,
    bloco.ideiaCentral,
    ...bloco.palavrasChave,
    ...bloco.conceitosRelacionados,
    ...bloco.argumentos.flatMap((a) => [
      a.titulo,
      a.causa,
      a.consequencia,
      a.desenvolvimentoSugerido,
    ]),
    ...bloco.repertorios.flatMap(collectRepertorioTexts),
  ];
}

function findForbiddenPromise(texts: string[]): string | null {
  for (const raw of texts) {
    const norm = normalizeText(raw);
    for (const expr of FORBIDDEN_SCORE_PROMISES) {
      if (norm.includes(expr)) {
        return expr;
      }
    }
  }
  return null;
}

function checkScorePromises(plano: EnemPlanoRedacao, warnings: PedagogyWarning[]): void {
  const { introducao, d1, d2, conclusao } = plano.estruturaEnem;

  const sectionBuckets: Array<{ section?: PedagogySection; texts: string[] }> = [
    {
      section: "introducao",
      texts: [
        introducao.contextualizacao,
        introducao.problemaCentral,
        introducao.teseSugerida,
        ...introducao.palavrasChave,
        ...collectRepertorioTexts(introducao.repertorioAbertura),
      ],
    },
    { section: "d1", texts: collectDesenvolvimentoTexts(d1) },
    { section: "d2", texts: collectDesenvolvimentoTexts(d2) },
    {
      section: "conclusao",
      texts: [
        conclusao.retomadaTese,
        conclusao.fraseFechamento,
        ...conclusao.propostasIntervencao.flatMap((p) => [
          p.titulo,
          p.agente,
          p.acao,
          p.meioModo,
          p.efeitoFinalidade,
          p.detalhamento,
          p.paragrafoModelo,
        ]),
      ],
    },
    {
      texts: [
        plano.tema,
        plano.eixoTematico,
        plano.recorteTematico,
        ...plano.palavrasChave.flatMap((k) => [k.termo, ...k.sinonimos, k.comoUsar]),
        ...plano.conceitos.flatMap((c) => [c.nome, c.area, c.definicao, c.aplicacaoNoTema]),
      ],
    },
  ];

  for (const bucket of sectionBuckets) {
    const match = findForbiddenPromise(bucket.texts);
    if (match) {
      warnings.push({
        code: "PROMESSA_DE_NOTA",
        severity: "error",
        message: `Expressão proibida encontrada no plano ("${match}"). O sistema não pode prometer nota ou aprovação no ENEM.`,
        ...(bucket.section ? { section: bucket.section } : {}),
      });
    }
  }
}

function isCoringaRepertorio(rep: Repertorio): boolean {
  const haystack = normalizeText(`${rep.titulo} ${rep.autorOuFonte} ${rep.resumo}`);
  return CORINGA_MATCHERS.some((matcher) => matcher.test(haystack));
}

function extractRelevantThemeTerms(plano: EnemPlanoRedacao): string[] {
  const raw = normalizeText(`${plano.tema} ${plano.recorteTematico}`);
  const tokens = raw.split(/[^a-z0-9]+/).filter(Boolean);
  const unique = new Set<string>();
  for (const token of tokens) {
    if (token.length < 4 || THEME_STOPWORDS.has(token)) continue;
    unique.add(token);
  }
  return Array.from(unique);
}

function hasThemeConnection(comoConectar: string, themeTerms: string[]): boolean {
  if (themeTerms.length === 0) return true;
  const norm = normalizeText(comoConectar);
  const tokens = norm.split(/[^a-z0-9]+/).filter(Boolean);

  return themeTerms.some((term) => {
    if (term.length === 4) {
      return tokens.includes(term);
    }
    const stem = term.slice(0, 5);
    return tokens.some((tok) => tok.startsWith(stem)) || norm.includes(stem);
  });
}

function normalizeSectionTitle(title: string): string {
  return normalizeText(title)
    .replace(/^(?:d1|d2|desenvolvimento\s*[12]|eixo\s*[12]|\d+)\s*[:.-]\s*/i, "")
    .replace(/[^a-z0-9\s]/g, "")
    .trim();
}

function isGenericStateGapTitle(normTitle: string): boolean {
  return /(omissao|lacuna|negligencia|insuficiencia|falha)\s+(estatal|do\s+estado|governamental|do\s+poder\s+publico)/.test(
    normTitle
  );
}

function isGenericSocioculturalTitle(normTitle: string): boolean {
  return /(negligencia|estigma|silenciamento|heranca|cultura|normalizacao)\s+(sociocultural|social|cultural|familiar)/.test(
    normTitle
  );
}

function checkD1D2Quality(
  plano: EnemPlanoRedacao,
  themeTerms: string[],
  warnings: PedagogyWarning[]
): void {
  const { d1, d2 } = plano.estruturaEnem;
  const d1Norm = normalizeSectionTitle(d1.titulo);
  const d2Norm = normalizeSectionTitle(d2.titulo);

  if (d1Norm.length > 0 && d1Norm === d2Norm) {
    warnings.push({
      code: "D1_D2_GENERICOS_OU_REPETIDOS",
      severity: "error",
      section: "d2",
      message: "Os títulos de D1 e D2 são equivalentes. Cada desenvolvimento deve defender uma causa distinta.",
    });
  }

  for (const [section, bloco] of [
    ["d1", d1],
    ["d2", d2],
  ] as const) {
    const repeatedArg = bloco.argumentos.find(
      (arg) => normalizeText(arg.causa) === normalizeText(arg.consequencia)
    );
    if (repeatedArg) {
      warnings.push({
        code: "D1_D2_GENERICOS_OU_REPETIDOS",
        severity: "error",
        section,
        message: `No argumento "${repeatedArg.titulo}", causa e consequência são idênticas.`,
      });
    }
  }

  if (!plano.modoDemo) {
    const d1RawNorm = normalizeText(d1.titulo);
    const d2RawNorm = normalizeText(d2.titulo);
    const matchesGenericPair =
      (isGenericStateGapTitle(d1RawNorm) && isGenericSocioculturalTitle(d2RawNorm)) ||
      (isGenericStateGapTitle(d2RawNorm) && isGenericSocioculturalTitle(d1RawNorm));

    if (matchesGenericPair) {
      const titlesReferenceTheme =
        hasThemeConnection(d1.titulo, themeTerms) &&
        hasThemeConnection(d2.titulo, themeTerms);

      if (!titlesReferenceTheme) {
        warnings.push({
          code: "D1_D2_GENERICOS_OU_REPETIDOS",
          severity: "error",
          message:
            'D1 e D2 reproduzem o par genérico ("omissão estatal" + "negligência sociocultural") sem recorte temático concreto.',
        });
      }
    }
  }
}

function isSuperficialC5Element(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 4) return true;
  return PLACEHOLDER_C5_VALUES.has(normalizeText(trimmed));
}

function checkStructuralCompleteness(
  plano: EnemPlanoRedacao,
  warnings: PedagogyWarning[]
): void {
  if (plano.modoDemo) return;
  const { d1, d2, conclusao } = plano.estruturaEnem;
  const gaps: string[] = [];

  if (plano.palavrasChave.length < 3) {
    gaps.push(`palavrasChave (${plano.palavrasChave.length}/3)`);
  }
  if (plano.conceitos.length < 4) {
    gaps.push(`conceitos (${plano.conceitos.length}/4)`);
  }
  if (d1.argumentos.length < 2) {
    gaps.push(`D1 argumentos (${d1.argumentos.length}/2)`);
  }
  if (d1.repertorios.length < 2) {
    gaps.push(`D1 repertórios (${d1.repertorios.length}/2)`);
  }
  if (d2.argumentos.length < 2) {
    gaps.push(`D2 argumentos (${d2.argumentos.length}/2)`);
  }
  if (d2.repertorios.length < 2) {
    gaps.push(`D2 repertórios (${d2.repertorios.length}/2)`);
  }
  if (conclusao.propostasIntervencao.length < 2) {
    gaps.push(`propostas C5 (${conclusao.propostasIntervencao.length}/2)`);
  }

  if (gaps.length > 0) {
    warnings.push({
      code: "ESTRUTURA_INCOMPLETA",
      severity: "error",
      message: `Mínimos estruturais de RP-03 não atendidos: ${gaps.join(", ")}.`,
    });
  }
}

export function hasCriticalPedagogyError(result: PedagogyAuditResult): boolean {
  return result.warnings.some((w) => w.code === "PROMESSA_DE_NOTA");
}

/**
 * Audita regras pedagógicas de Redação ENEM sobre um plano estruturado.
 * Módulo puro de domínio: não executa chamadas de rede ou IA.
 */
export function auditPlanoPedagogico(plano: EnemPlanoRedacao): PedagogyAuditResult {
  const warnings: PedagogyWarning[] = [];
  const { introducao, d1, d2, conclusao } = plano.estruturaEnem;

  // RP-01: zero promessa de nota ou aprovação
  checkScorePromises(plano, warnings);

  // RP-03: completude estrutural mínima em planos gerados por IA real
  checkStructuralCompleteness(plano, warnings);

  // Coleta repertórios preservando a seção de origem
  const taggedRepertorios: Array<{ section: "introducao" | "d1" | "d2"; rep: Repertorio }> = [
    { section: "introducao", rep: introducao.repertorioAbertura },
    ...d1.repertorios.map((rep) => ({ section: "d1" as const, rep })),
    ...d2.repertorios.map((rep) => ({ section: "d2" as const, rep })),
  ];

  const themeTerms = extractRelevantThemeTerms(plano);

  // RP-04: limite de repertórios coringa e vínculo obrigatório ao tema em IA real
  if (!plano.modoDemo) {
    const coringas = taggedRepertorios.filter(({ rep }) => isCoringaRepertorio(rep));
    if (coringas.length > 1) {
      warnings.push({
        code: "EXCESSO_REPERTORIO_CORINGA",
        severity: "error",
        message: `O plano usa ${coringas.length} repertórios da lista coringa monitorada; o máximo permitido em IA real é 1.`,
      });
    } else if (coringas.length === 1 && !hasThemeConnection(coringas[0].rep.comoConectar, themeTerms)) {
      warnings.push({
        code: "EXCESSO_REPERTORIO_CORINGA",
        severity: "error",
        section: coringas[0].section,
        message: `O repertório coringa "${coringas[0].rep.titulo}" não explicita relação direta com termos relevantes do tema em comoConectar.`,
      });
    }
  }

  // RP-04: variedade mínima de áreas de repertório
  const distinctTypes = new Set(taggedRepertorios.map(({ rep }) => rep.tipo));
  if (distinctTypes.size < 3) {
    warnings.push({
      code: "BAIXA_VARIEDADE_REPERTORIO",
      severity: "warning",
      message: `Os repertórios cobrem apenas ${distinctTypes.size} tipo(s) distinto(s); recomenda-se pelo menos 3 áreas diferentes.`,
    });
  }

  // RP-04 / RP-06: conexão temática explícita em cada repertório
  for (const { section, rep } of taggedRepertorios) {
    if (!hasThemeConnection(rep.comoConectar, themeTerms)) {
      warnings.push({
        code: "REPERTORIO_SEM_CONEXAO_TEMATICA",
        severity: "warning",
        section,
        message: `O repertório "${rep.titulo}" não explicita relação direta com termos centrais do tema em comoConectar.`,
      });
    }
  }

  // RP-05: distinção causal e anti-padronização entre D1 e D2
  checkD1D2Quality(plano, themeTerms, warnings);

  // RP-06: completude qualitativa dos 5 elementos da C5
  for (const proposta of conclusao.propostasIntervencao) {
    const elements = [
      { label: "Agente", value: proposta.agente },
      { label: "Ação", value: proposta.acao },
      { label: "Meio/Modo", value: proposta.meioModo },
      { label: "Efeito/Finalidade", value: proposta.efeitoFinalidade },
      { label: "Detalhamento", value: proposta.detalhamento },
    ];
    const superficial = elements.filter((el) => isSuperficialC5Element(el.value));
    if (superficial.length > 0) {
      warnings.push({
        code: "C5_ELEMENTO_SUPERFICIAL",
        severity: "warning",
        section: "conclusao",
        message: `Na proposta "${proposta.titulo}", elemento(s) da C5 superficial(is): ${superficial
          .map((s) => s.label)
          .join(", ")}.`,
      });
    }
  }

  return {
    passed: warnings.every((w) => w.severity !== "error"),
    warnings,
  };
}
