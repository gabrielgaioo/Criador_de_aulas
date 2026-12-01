import {
  MIND_MAP_CORES,
  PALAVRA_CHAVE_CATEGORIAS,
  REPERTORIO_SECOES,
  REPERTORIO_TIPOS,
} from "../types/enem";
import type {
  ArgumentoEnem,
  BlocoConclusao,
  BlocoDesenvolvimento,
  BlocoIntroducao,
  Conceito,
  EnemPlanoRedacao,
  ImagemSugestao,
  ImagemSugestaoRaw,
  MindMapCor,
  MindMapNode,
  PalavraChave,
  PalavraChaveCategoria,
  ParseResult,
  PropostaIntervencao,
  Repertorio,
  RepertorioSecao,
  RepertorioTipo,
} from "../types/enem";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readNonEmptyString(
  obj: Record<string, unknown>,
  key: string,
  path: string
): ParseResult<string> {
  const value = obj[key];
  if (typeof value !== "string" || value.trim().length === 0) {
    return { ok: false, error: `Campo obrigatório ausente ou vazio: ${path}.${key}` };
  }
  return { ok: true, value: value.trim() };
}

function readStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim());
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
  path: string
): ParseResult<Repertorio> {
  if (!isRecord(raw)) {
    return { ok: false, error: `Objeto inválido em ${path}` };
  }
  const titulo = readNonEmptyString(raw, "titulo", path);
  if (!titulo.ok) return titulo;
  const autorOuFonte = readNonEmptyString(raw, "autorOuFonte", path);
  if (!autorOuFonte.ok) return autorOuFonte;
  const resumo = readNonEmptyString(raw, "resumo", path);
  if (!resumo.ok) return resumo;
  const comoConectar = readNonEmptyString(raw, "comoConectar", path);
  if (!comoConectar.ok) return comoConectar;

  const tipo = parseEnum<RepertorioTipo>(raw.tipo, REPERTORIO_TIPOS, "Filosofia/Sociologia");
  const indicadoPara = parseEnum<RepertorioSecao>(
    raw.indicadoPara,
    REPERTORIO_SECOES,
    fallbackSecao
  );
  const precisaVerificacao =
    typeof raw.precisaVerificacao === "boolean"
      ? raw.precisaVerificacao
      : tipo === "Dados/Atualidades" || tipo === "Legislação";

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

function parseArgumento(raw: unknown, path: string): ParseResult<ArgumentoEnem> {
  if (!isRecord(raw)) {
    return { ok: false, error: `Argumento inválido em ${path}` };
  }
  const titulo = readNonEmptyString(raw, "titulo", path);
  if (!titulo.ok) return titulo;
  const causa = readNonEmptyString(raw, "causa", path);
  if (!causa.ok) return causa;
  const consequencia = readNonEmptyString(raw, "consequencia", path);
  if (!consequencia.ok) return consequencia;
  const desenvolvimentoSugerido = readNonEmptyString(raw, "desenvolvimentoSugerido", path);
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
  path: string
): ParseResult<BlocoDesenvolvimento> {
  if (!isRecord(raw)) {
    return { ok: false, error: `Bloco inválido em ${path}` };
  }
  const titulo = readNonEmptyString(raw, "titulo", path);
  if (!titulo.ok) return titulo;
  const ideiaCentral = readNonEmptyString(raw, "ideiaCentral", path);
  if (!ideiaCentral.ok) return ideiaCentral;

  if (!Array.isArray(raw.argumentos) || raw.argumentos.length === 0) {
    return { ok: false, error: `Lista de argumentos vazia em ${path}` };
  }
  const argumentos: ArgumentoEnem[] = [];
  for (let i = 0; i < raw.argumentos.length; i++) {
    const parsed = parseArgumento(raw.argumentos[i], `${path}.argumentos[${i}]`);
    if (!parsed.ok) return parsed;
    argumentos.push(parsed.value);
  }

  if (!Array.isArray(raw.repertorios) || raw.repertorios.length === 0) {
    return { ok: false, error: `Lista de repertórios vazia em ${path}` };
  }
  const repertorios: Repertorio[] = [];
  for (let i = 0; i < raw.repertorios.length; i++) {
    const parsed = parseRepertorio(raw.repertorios[i], secao, `${path}.repertorios[${i}]`);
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

function parseIntroducao(raw: unknown, path: string): ParseResult<BlocoIntroducao> {
  if (!isRecord(raw)) {
    return { ok: false, error: `Bloco inválido em ${path}` };
  }
  const contextualizacao = readNonEmptyString(raw, "contextualizacao", path);
  if (!contextualizacao.ok) return contextualizacao;
  const problemaCentral = readNonEmptyString(raw, "problemaCentral", path);
  if (!problemaCentral.ok) return problemaCentral;
  const teseSugerida = readNonEmptyString(raw, "teseSugerida", path);
  if (!teseSugerida.ok) return teseSugerida;
  const repertorioAbertura = parseRepertorio(
    raw.repertorioAbertura,
    "Introdução",
    `${path}.repertorioAbertura`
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

function parseProposta(raw: unknown, path: string): ParseResult<PropostaIntervencao> {
  if (!isRecord(raw)) {
    return { ok: false, error: `Proposta inválida em ${path}` };
  }
  const titulo = readNonEmptyString(raw, "titulo", path);
  if (!titulo.ok) return titulo;
  const agente = readNonEmptyString(raw, "agente", path);
  if (!agente.ok) return agente;
  const acao = readNonEmptyString(raw, "acao", path);
  if (!acao.ok) return acao;
  const meioModo = readNonEmptyString(raw, "meioModo", path);
  if (!meioModo.ok) return meioModo;
  const efeitoFinalidade = readNonEmptyString(raw, "efeitoFinalidade", path);
  if (!efeitoFinalidade.ok) return efeitoFinalidade;
  const detalhamento = readNonEmptyString(raw, "detalhamento", path);
  if (!detalhamento.ok) return detalhamento;
  const paragrafoModelo = readNonEmptyString(raw, "paragrafoModelo", path);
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

function parseConclusao(raw: unknown, path: string): ParseResult<BlocoConclusao> {
  if (!isRecord(raw)) {
    return { ok: false, error: `Bloco inválido em ${path}` };
  }
  const retomadaTese = readNonEmptyString(raw, "retomadaTese", path);
  if (!retomadaTese.ok) return retomadaTese;
  const fraseFechamento = readNonEmptyString(raw, "fraseFechamento", path);
  if (!fraseFechamento.ok) return fraseFechamento;

  if (!Array.isArray(raw.propostasIntervencao) || raw.propostasIntervencao.length === 0) {
    return { ok: false, error: `Lista de propostas de intervenção vazia em ${path}` };
  }
  const propostasIntervencao: PropostaIntervencao[] = [];
  for (let i = 0; i < raw.propostasIntervencao.length; i++) {
    const parsed = parseProposta(
      raw.propostasIntervencao[i],
      `${path}.propostasIntervencao[${i}]`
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

function parseMindMapNode(raw: unknown, fallbackId: string): MindMapNode | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.label !== "string" || raw.label.trim().length === 0) return null;

  const id =
    typeof raw.id === "string" && raw.id.trim().length > 0 ? raw.id.trim() : fallbackId;
  const sublabel =
    typeof raw.sublabel === "string" && raw.sublabel.trim().length > 0
      ? raw.sublabel.trim()
      : undefined;
  const cor = parseEnum<MindMapCor>(raw.cor, MIND_MAP_CORES, "indigo");

  const children = Array.isArray(raw.children)
    ? raw.children
        .map((child, idx) => parseMindMapNode(child, `${id}-${idx}`))
        .filter((node): node is MindMapNode => node !== null)
    : undefined;

  return {
    id,
    label: raw.label.trim(),
    sublabel,
    cor,
    children: children && children.length > 0 ? children : undefined,
  };
}

function parsePalavrasChave(raw: unknown): PalavraChave[] {
  if (!Array.isArray(raw)) return [];
  const items: PalavraChave[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    if (typeof entry.termo !== "string" || !entry.termo.trim()) continue;
    if (typeof entry.comoUsar !== "string" || !entry.comoUsar.trim()) continue;
    items.push({
      termo: entry.termo.trim(),
      categoria: parseEnum<PalavraChaveCategoria>(
        entry.categoria,
        PALAVRA_CHAVE_CATEGORIAS,
        "Eixo Temático"
      ),
      comoUsar: entry.comoUsar.trim(),
    });
  }
  return items;
}

function parseConceitos(raw: unknown): Conceito[] {
  if (!Array.isArray(raw)) return [];
  const items: Conceito[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    if (typeof entry.nome !== "string" || !entry.nome.trim()) continue;
    if (typeof entry.definicao !== "string" || !entry.definicao.trim()) continue;
    if (typeof entry.aplicacaoNoTema !== "string" || !entry.aplicacaoNoTema.trim()) continue;
    items.push({
      nome: entry.nome.trim(),
      area: typeof entry.area === "string" && entry.area.trim() ? entry.area.trim() : "Ciências Humanas",
      definicao: entry.definicao.trim(),
      aplicacaoNoTema: entry.aplicacaoNoTema.trim(),
    });
  }
  return items;
}

function parseImagensRaw(raw: unknown): ImagemSugestaoRaw[] {
  if (!Array.isArray(raw)) return [];
  const items: ImagemSugestaoRaw[] = [];
  for (const entry of raw.slice(0, 4)) {
    if (!isRecord(entry)) continue;
    if (typeof entry.titulo !== "string" || !entry.titulo.trim()) continue;
    if (typeof entry.legenda !== "string" || !entry.legenda.trim()) continue;
    if (typeof entry.relacaoComTema !== "string" || !entry.relacaoComTema.trim()) continue;
    if (typeof entry.promptVisual !== "string" || !entry.promptVisual.trim()) continue;
    items.push({
      titulo: entry.titulo.trim(),
      legenda: entry.legenda.trim(),
      relacaoComTema: entry.relacaoComTema.trim(),
      promptVisual: entry.promptVisual.trim(),
    });
  }
  return items;
}

export interface ValidatedAiPlano extends Omit<EnemPlanoRedacao, "imagens" | "modoDemo"> {
  imagens: ImagemSugestaoRaw[];
}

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

export function parseAiPlanoPayload(
  raw: unknown,
  tema: string
): ParseResult<ValidatedAiPlano> {
  if (!isRecord(raw)) {
    return { ok: false, error: "Resposta da IA não é um objeto JSON válido." };
  }

  const eixoTematico = readNonEmptyString(raw, "eixoTematico", "plano");
  if (!eixoTematico.ok) return eixoTematico;

  const recorteTematico = readNonEmptyString(raw, "recorteTematico", "plano");
  if (!recorteTematico.ok) return recorteTematico;

  if (!isRecord(raw.estruturaEnem)) {
    return { ok: false, error: "Campo obrigatório ausente: plano.estruturaEnem" };
  }

  const introducao = parseIntroducao(raw.estruturaEnem.introducao, "estruturaEnem.introducao");
  if (!introducao.ok) return introducao;

  const d1 = parseDesenvolvimento(raw.estruturaEnem.d1, "D1", "estruturaEnem.d1");
  if (!d1.ok) return d1;

  const d2 = parseDesenvolvimento(raw.estruturaEnem.d2, "D2", "estruturaEnem.d2");
  if (!d2.ok) return d2;

  const conclusao = parseConclusao(raw.estruturaEnem.conclusao, "estruturaEnem.conclusao");
  if (!conclusao.ok) return conclusao;

  const mapaMental = parseMindMapNode(raw.mapaMental, "root") ?? {
    id: "root",
    label: tema.length > 48 ? `${tema.slice(0, 45)}...` : tema,
    sublabel: "Tema Central ENEM",
    cor: "indigo",
  };

  return {
    ok: true,
    value: {
      tema,
      eixoTematico: eixoTematico.value,
      recorteTematico: recorteTematico.value,
      palavrasChave: parsePalavrasChave(raw.palavrasChave),
      conceitos: parseConceitos(raw.conceitos),
      mapaMental,
      estruturaEnem: {
        introducao: introducao.value,
        d1: d1.value,
        d2: d2.value,
        conclusao: conclusao.value,
      },
      imagens: parseImagensRaw(raw.imagens),
    },
  };
}

function parseImagensHydrated(raw: unknown): ImagemSugestao[] {
  if (!Array.isArray(raw)) return [];
  const items: ImagemSugestao[] = [];
  for (const entry of raw.slice(0, 6)) {
    if (!isRecord(entry)) continue;
    if (typeof entry.titulo !== "string" || !entry.titulo.trim()) continue;
    if (typeof entry.legenda !== "string" || !entry.legenda.trim()) continue;
    if (typeof entry.relacaoComTema !== "string" || !entry.relacaoComTema.trim()) continue;
    if (typeof entry.promptVisual !== "string" || !entry.promptVisual.trim()) continue;
    if (typeof entry.imageUrl !== "string" || !entry.imageUrl.trim()) continue;
    items.push({
      titulo: entry.titulo.trim(),
      legenda: entry.legenda.trim(),
      relacaoComTema: entry.relacaoComTema.trim(),
      promptVisual: entry.promptVisual.trim(),
      imageUrl: entry.imageUrl.trim(),
      isAiGenerated: Boolean(entry.isAiGenerated),
    });
  }
  return items;
}

export function parseClientPlanoPayload(raw: unknown): ParseResult<EnemPlanoRedacao> {
  if (!isRecord(raw) || typeof raw.tema !== "string" || !raw.tema.trim()) {
    return { ok: false, error: "Plano de redação inválido." };
  }
  const base = parseAiPlanoPayload(raw, raw.tema.trim());
  if (!base.ok) return base;
  return {
    ok: true,
    value: {
      ...base.value,
      imagens: parseImagensHydrated(raw.imagens),
      modoDemo: Boolean(raw.modoDemo),
    },
  };
}

export function parseExplorarRequest(
  raw: unknown
): ParseResult<{ pergunta: string; plano: EnemPlanoRedacao }> {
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
  return {
    ok: true,
    value: { pergunta, plano: planoRes.value },
  };
}
