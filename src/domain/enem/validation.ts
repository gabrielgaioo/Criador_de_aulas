import { deriveMindMap } from "./mind-map";
import {
  PALAVRA_CHAVE_CATEGORIAS,
  REPERTORIO_SECOES,
  REPERTORIO_TIPOS,
} from "./types";
import type {
  ArgumentoEnem,
  BlocoConclusao,
  BlocoDesenvolvimento,
  BlocoIntroducao,
  Conceito,
  EnemPlanoRedacao,
  PalavraChave,
  PalavraChaveCategoria,
  ParseResult,
  PropostaIntervencao,
  Repertorio,
  RepertorioSecao,
  RepertorioTipo,
  SelectedSources,
} from "./types";

type ParseMode = "ai" | "client";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readParsedString(value: unknown, allowEmpty: boolean): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!allowEmpty && trimmed.length === 0) return null;
  return trimmed;
}

function readStringField(
  obj: Record<string, unknown>,
  key: string,
  path: string,
  allowEmpty = false
): ParseResult<string> {
  const value = readParsedString(obj[key], allowEmpty);
  if (value === null) {
    return { ok: false, error: `Campo obrigatório ausente ou vazio: ${path}.${key}` };
  }
  return { ok: true, value };
}

function readStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim());
}

function readUniqueStringArray(value: unknown): string[] {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const item of readStringArray(value)) {
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  return unique;
}

function requiresFactualVerification(
  tipo: RepertorioTipo,
  autorOuFonte: string,
  resumo: string
): boolean {
  if (tipo === "Dados/Atualidades" || tipo === "Legislação") {
    return true;
  }
  const combined = `${autorOuFonte} ${resumo}`;
  if (/%/.test(combined)) {
    return true;
  }
  if (/(?:^|\W)(?:IBGE|OMS|IPEA|ONU|Datafolha|PNAD)(?:\W|$)/i.test(combined)) {
    return true;
  }
  return /\b(?:Lei\s*n[º°o.]?|Art\.|Artigos?\b|Decretos?\b)/i.test(combined);
}

function parseEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  if (typeof value === "string") {
    const match = allowed.find((item) => item === value.trim());
    if (match) return match;
  }
  return fallback;
}

function parseRepertorio(
  raw: unknown,
  fallbackSecao: RepertorioSecao,
  path: string,
  mode: ParseMode
): ParseResult<Repertorio> {
  if (!isRecord(raw)) {
    return { ok: false, error: `Objeto inválido em ${path}` };
  }
  const allowEmpty = mode === "client";
  const titulo = readStringField(raw, "titulo", path, allowEmpty);
  if (!titulo.ok) return titulo;
  const autorOuFonte = readStringField(raw, "autorOuFonte", path, allowEmpty);
  if (!autorOuFonte.ok) return autorOuFonte;
  const resumo = readStringField(raw, "resumo", path, allowEmpty);
  if (!resumo.ok) return resumo;
  const comoConectar = readStringField(raw, "comoConectar", path, allowEmpty);
  if (!comoConectar.ok) return comoConectar;

  const tipo = parseEnum<RepertorioTipo>(raw.tipo, REPERTORIO_TIPOS, "Filosofia/Sociologia");
  const indicadoPara = parseEnum<RepertorioSecao>(
    raw.indicadoPara,
    REPERTORIO_SECOES,
    fallbackSecao
  );
  const computedVerification = requiresFactualVerification(
    tipo,
    autorOuFonte.value,
    resumo.value
  );
  const precisaVerificacao =
    mode === "ai"
      ? computedVerification || raw.precisaVerificacao === true
      : typeof raw.precisaVerificacao === "boolean"
        ? raw.precisaVerificacao
        : computedVerification;

  return {
    ok: true,
    value: {
      titulo: titulo.value,
      tipo,
      autorOuFonte: autorOuFonte.value,
      resumo: resumo.value,
      comoConectar: comoConectar.value,
      indicadoPara,
      precisaVerificacao,
    },
  };
}

function parseArgumento(
  raw: unknown,
  path: string,
  mode: ParseMode
): ParseResult<ArgumentoEnem> {
  if (!isRecord(raw)) {
    return { ok: false, error: `Argumento inválido em ${path}` };
  }
  const allowEmpty = mode === "client";
  const titulo = readStringField(raw, "titulo", path, allowEmpty);
  if (!titulo.ok) return titulo;
  const causa = readStringField(raw, "causa", path, allowEmpty);
  if (!causa.ok) return causa;
  const consequencia = readStringField(raw, "consequencia", path, allowEmpty);
  if (!consequencia.ok) return consequencia;
  const desenvolvimentoSugerido = readStringField(
    raw,
    "desenvolvimentoSugerido",
    path,
    allowEmpty
  );
  if (!desenvolvimentoSugerido.ok) return desenvolvimentoSugerido;

  return {
    ok: true,
    value: {
      titulo: titulo.value,
      causa: causa.value,
      consequencia: consequencia.value,
      desenvolvimentoSugerido: desenvolvimentoSugerido.value,
    },
  };
}

function parseDesenvolvimento(
  raw: unknown,
  secao: "D1" | "D2",
  path: string,
  mode: ParseMode
): ParseResult<BlocoDesenvolvimento> {
  if (!isRecord(raw)) {
    return { ok: false, error: `Bloco inválido em ${path}` };
  }
  const allowEmpty = mode === "client";
  const titulo = readStringField(raw, "titulo", path, allowEmpty);
  if (!titulo.ok) return titulo;
  const ideiaCentral = readStringField(raw, "ideiaCentral", path, allowEmpty);
  if (!ideiaCentral.ok) return ideiaCentral;

  if (!Array.isArray(raw.argumentos) || raw.argumentos.length === 0) {
    return { ok: false, error: `Lista de argumentos vazia em ${path}` };
  }
  const argumentos: ArgumentoEnem[] = [];
  for (let i = 0; i < raw.argumentos.length; i++) {
    const parsed = parseArgumento(raw.argumentos[i], `${path}.argumentos[${i}]`, mode);
    if (!parsed.ok) return parsed;
    argumentos.push(parsed.value);
  }

  if (!Array.isArray(raw.repertorios) || raw.repertorios.length === 0) {
    return { ok: false, error: `Lista de repertórios vazia em ${path}` };
  }
  const repertorios: Repertorio[] = [];
  for (let i = 0; i < raw.repertorios.length; i++) {
    const parsed = parseRepertorio(
      raw.repertorios[i],
      secao,
      `${path}.repertorios[${i}]`,
      mode
    );
    if (!parsed.ok) return parsed;
    repertorios.push(parsed.value);
  }

  return {
    ok: true,
    value: {
      titulo: titulo.value,
      ideiaCentral: ideiaCentral.value,
      argumentos,
      repertorios,
      conceitosRelacionados: readStringArray(raw.conceitosRelacionados),
      palavrasChave: readStringArray(raw.palavrasChave),
    },
  };
}

function parseIntroducao(
  raw: unknown,
  path: string,
  mode: ParseMode
): ParseResult<BlocoIntroducao> {
  if (!isRecord(raw)) {
    return { ok: false, error: `Bloco inválido em ${path}` };
  }
  const allowEmpty = mode === "client";
  const contextualizacao = readStringField(raw, "contextualizacao", path, allowEmpty);
  if (!contextualizacao.ok) return contextualizacao;
  const problemaCentral = readStringField(raw, "problemaCentral", path, allowEmpty);
  if (!problemaCentral.ok) return problemaCentral;
  const teseSugerida = readStringField(raw, "teseSugerida", path, allowEmpty);
  if (!teseSugerida.ok) return teseSugerida;
  const repertorioAbertura = parseRepertorio(
    raw.repertorioAbertura,
    "Introdução",
    `${path}.repertorioAbertura`,
    mode
  );
  if (!repertorioAbertura.ok) return repertorioAbertura;

  return {
    ok: true,
    value: {
      contextualizacao: contextualizacao.value,
      problemaCentral: problemaCentral.value,
      teseSugerida: teseSugerida.value,
      palavrasChave: readStringArray(raw.palavrasChave),
      repertorioAbertura: repertorioAbertura.value,
    },
  };
}

function parseProposta(
  raw: unknown,
  path: string,
  mode: ParseMode
): ParseResult<PropostaIntervencao> {
  if (!isRecord(raw)) {
    return { ok: false, error: `Proposta inválida em ${path}` };
  }
  const allowEmpty = mode === "client";
  const titulo = readStringField(raw, "titulo", path, allowEmpty);
  if (!titulo.ok) return titulo;
  const agente = readStringField(raw, "agente", path, allowEmpty);
  if (!agente.ok) return agente;
  const acao = readStringField(raw, "acao", path, allowEmpty);
  if (!acao.ok) return acao;
  const meioModo = readStringField(raw, "meioModo", path, allowEmpty);
  if (!meioModo.ok) return meioModo;
  const efeitoFinalidade = readStringField(raw, "efeitoFinalidade", path, allowEmpty);
  if (!efeitoFinalidade.ok) return efeitoFinalidade;
  const detalhamento = readStringField(raw, "detalhamento", path, allowEmpty);
  if (!detalhamento.ok) return detalhamento;
  const paragrafoModelo = readStringField(raw, "paragrafoModelo", path, allowEmpty);
  if (!paragrafoModelo.ok) return paragrafoModelo;

  return {
    ok: true,
    value: {
      titulo: titulo.value,
      agente: agente.value,
      acao: acao.value,
      meioModo: meioModo.value,
      efeitoFinalidade: efeitoFinalidade.value,
      detalhamento: detalhamento.value,
      paragrafoModelo: paragrafoModelo.value,
    },
  };
}

function parseConclusao(
  raw: unknown,
  path: string,
  mode: ParseMode
): ParseResult<BlocoConclusao> {
  if (!isRecord(raw)) {
    return { ok: false, error: `Bloco inválido em ${path}` };
  }
  const allowEmpty = mode === "client";
  const retomadaTese = readStringField(raw, "retomadaTese", path, allowEmpty);
  if (!retomadaTese.ok) return retomadaTese;
  const fraseFechamento = readStringField(raw, "fraseFechamento", path, allowEmpty);
  if (!fraseFechamento.ok) return fraseFechamento;

  if (!Array.isArray(raw.propostasIntervencao) || raw.propostasIntervencao.length === 0) {
    return { ok: false, error: `Lista de propostas de intervenção vazia em ${path}` };
  }
  const propostasIntervencao: PropostaIntervencao[] = [];
  for (let i = 0; i < raw.propostasIntervencao.length; i++) {
    const parsed = parseProposta(
      raw.propostasIntervencao[i],
      `${path}.propostasIntervencao[${i}]`,
      mode
    );
    if (!parsed.ok) return parsed;
    propostasIntervencao.push(parsed.value);
  }

  return {
    ok: true,
    value: {
      retomadaTese: retomadaTese.value,
      propostasIntervencao,
      fraseFechamento: fraseFechamento.value,
    },
  };
}

function parsePalavrasChave(raw: unknown, mode: ParseMode): PalavraChave[] {
  if (!Array.isArray(raw)) return [];
  const allowEmpty = mode === "client";
  const items: PalavraChave[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    const termo = readParsedString(entry.termo, allowEmpty);
    const comoUsar = readParsedString(entry.comoUsar, allowEmpty);
    if (termo === null || comoUsar === null) continue;
    const sinonimos =
      mode === "ai"
        ? readUniqueStringArray(entry.sinonimos)
        : Array.isArray(entry.sinonimos)
          ? entry.sinonimos
              .filter((s): s is string => typeof s === "string")
              .map((s) => s.trim())
          : [];
    items.push({
      termo,
      categoria: parseEnum<PalavraChaveCategoria>(
        entry.categoria,
        PALAVRA_CHAVE_CATEGORIAS,
        "Eixo Temático"
      ),
      sinonimos,
      comoUsar,
    });
  }
  return items;
}

function parseConceitos(raw: unknown, mode: ParseMode): Conceito[] {
  if (!Array.isArray(raw)) return [];
  const allowEmpty = mode === "client";
  const items: Conceito[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    const nome = readParsedString(entry.nome, allowEmpty);
    const definicao = readParsedString(entry.definicao, allowEmpty);
    const aplicacaoNoTema = readParsedString(entry.aplicacaoNoTema, allowEmpty);
    if (nome === null || definicao === null || aplicacaoNoTema === null) continue;
    const area = allowEmpty
      ? readParsedString(entry.area, true) ?? ""
      : readParsedString(entry.area, false) ?? "Ciências Humanas";
    items.push({
      nome,
      area,
      definicao,
      aplicacaoNoTema,
    });
  }
  return items;
}

export type ValidatedAiPlano = Omit<EnemPlanoRedacao, "modoDemo">;

export function parseGerarRequest(raw: unknown): ParseResult<{ tema: string }> {
  if (!isRecord(raw) || typeof raw.tema !== "string") {
    return { ok: false, error: "Informe o campo 'tema' no corpo da requisição." };
  }
  const tema = raw.tema.trim();
  if (tema.length < 4) {
    return { ok: false, error: "Digite um tema de redação com pelo menos 4 caracteres." };
  }
  if (tema.length > 260) {
    return { ok: false, error: "O tema deve ter no máximo 260 caracteres." };
  }
  return { ok: true, value: { tema } };
}

function parsePlanoCore(
  raw: unknown,
  tema: string,
  mode: ParseMode
): ParseResult<ValidatedAiPlano> {
  if (!isRecord(raw)) {
    return { ok: false, error: "Resposta da IA não é um objeto JSON válido." };
  }

  const allowEmpty = mode === "client";
  const eixoTematico = readStringField(raw, "eixoTematico", "plano", allowEmpty);
  if (!eixoTematico.ok) return eixoTematico;

  const recorteTematico = readStringField(raw, "recorteTematico", "plano", allowEmpty);
  if (!recorteTematico.ok) return recorteTematico;

  if (!isRecord(raw.estruturaEnem)) {
    return { ok: false, error: "Campo obrigatório ausente: plano.estruturaEnem" };
  }

  const introducao = parseIntroducao(
    raw.estruturaEnem.introducao,
    "estruturaEnem.introducao",
    mode
  );
  if (!introducao.ok) return introducao;

  const d1 = parseDesenvolvimento(raw.estruturaEnem.d1, "D1", "estruturaEnem.d1", mode);
  if (!d1.ok) return d1;

  const d2 = parseDesenvolvimento(raw.estruturaEnem.d2, "D2", "estruturaEnem.d2", mode);
  if (!d2.ok) return d2;

  const conclusao = parseConclusao(
    raw.estruturaEnem.conclusao,
    "estruturaEnem.conclusao",
    mode
  );
  if (!conclusao.ok) return conclusao;

  const estruturaEnem = {
    introducao: introducao.value,
    d1: d1.value,
    d2: d2.value,
    conclusao: conclusao.value,
  };

  return {
    ok: true,
    value: {
      tema,
      eixoTematico: eixoTematico.value,
      recorteTematico: recorteTematico.value,
      palavrasChave: parsePalavrasChave(raw.palavrasChave, mode),
      conceitos: parseConceitos(raw.conceitos, mode),
      mapaMental: deriveMindMap(tema, estruturaEnem),
      estruturaEnem,
    },
  };
}

export function parseAiPlanoPayload(
  raw: unknown,
  tema: string
): ParseResult<ValidatedAiPlano> {
  return parsePlanoCore(raw, tema, "ai");
}

export function parseClientPlanoPayload(raw: unknown): ParseResult<EnemPlanoRedacao> {
  if (!isRecord(raw) || typeof raw.tema !== "string" || !raw.tema.trim()) {
    return { ok: false, error: "Plano de redação inválido." };
  }
  const base = parsePlanoCore(raw, raw.tema.trim(), "client");
  if (!base.ok) return base;
  return {
    ok: true,
    value: {
      ...base.value,
      modoDemo: typeof raw.modoDemo === "boolean" ? raw.modoDemo : true,
    },
  };
}

export function parseExplorarRequest(
  raw: unknown
): ParseResult<{
  pergunta: string;
  plano: EnemPlanoRedacao;
  selectedSources?: SelectedSources;
}> {
  if (!isRecord(raw) || typeof raw.pergunta !== "string") {
    return { ok: false, error: "Informe uma pergunta válida." };
  }
  const pergunta = raw.pergunta.trim();
  if (pergunta.length < 2) {
    return { ok: false, error: "Digite uma pergunta com pelo menos 2 caracteres." };
  }
  if (pergunta.length > 500) {
    return { ok: false, error: "A pergunta deve ter no máximo 500 caracteres." };
  }
  const planoRes = parseClientPlanoPayload(raw.plano);
  if (!planoRes.ok) {
    return { ok: false, error: "Contexto do caderno inválido." };
  }

  if (raw.selectedSources === undefined || raw.selectedSources === null) {
    return {
      ok: true,
      value: { pergunta, plano: planoRes.value },
    };
  }

  if (!isRecord(raw.selectedSources)) {
    return { ok: false, error: "Filtro de fontes selecionadas inválido." };
  }

  const selectedSources: SelectedSources = {
    keywords: readUniqueStringArray(raw.selectedSources.keywords),
    concepts: readUniqueStringArray(raw.selectedSources.concepts),
  };

  return {
    ok: true,
    value: { pergunta, plano: planoRes.value, selectedSources },
  };
}
