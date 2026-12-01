export const PALAVRA_CHAVE_CATEGORIAS = [
  "Eixo Temático",
  "Causa",
  "Consequência",
  "Ação",
] as const;

export type PalavraChaveCategoria = (typeof PALAVRA_CHAVE_CATEGORIAS)[number];

export const REPERTORIO_TIPOS = [
  "Filosofia/Sociologia",
  "Literatura/Arte",
  "História",
  "Legislação",
  "Dados/Atualidades",
  "Cinema/Cultura Pop",
] as const;

export type RepertorioTipo = (typeof REPERTORIO_TIPOS)[number];

export const REPERTORIO_SECOES = ["Introdução", "D1", "D2"] as const;

export type RepertorioSecao = (typeof REPERTORIO_SECOES)[number];

export const MIND_MAP_CORES = [
  "indigo",
  "emerald",
  "amber",
  "rose",
  "sky",
  "violet",
] as const;

export type MindMapCor = (typeof MIND_MAP_CORES)[number];

export const ENEM_SECTION_IDS = [
  "introducao",
  "d1",
  "d2",
  "conclusao",
] as const;

export type EnemSectionId = (typeof ENEM_SECTION_IDS)[number];

export const CANVAS_VIEWS = [
  "estrutura",
  "mapa",
  "repertorios",
  "imagens",
] as const;

export type CanvasView = (typeof CANVAS_VIEWS)[number];

export interface PalavraChave {
  termo: string;
  categoria: PalavraChaveCategoria;
  comoUsar: string;
}

export interface Conceito {
  nome: string;
  area: string;
  definicao: string;
  aplicacaoNoTema: string;
}

export interface Repertorio {
  titulo: string;
  tipo: RepertorioTipo;
  autorOuFonte: string;
  resumo: string;
  comoConectar: string;
  indicadoPara: RepertorioSecao;
  precisaVerificacao?: boolean;
}

export interface BlocoIntroducao {
  contextualizacao: string;
  problemaCentral: string;
  teseSugerida: string;
  palavrasChave: string[];
  repertorioAbertura: Repertorio;
}

export interface ArgumentoEnem {
  titulo: string;
  causa: string;
  consequencia: string;
  desenvolvimentoSugerido: string;
}

export interface BlocoDesenvolvimento {
  titulo: string;
  ideiaCentral: string;
  argumentos: ArgumentoEnem[];
  repertorios: Repertorio[];
  conceitosRelacionados: string[];
  palavrasChave: string[];
}

export interface PropostaIntervencao {
  titulo: string;
  agente: string;
  acao: string;
  meioModo: string;
  efeitoFinalidade: string;
  detalhamento: string;
  paragrafoModelo: string;
}

export interface BlocoConclusao {
  retomadaTese: string;
  propostasIntervencao: PropostaIntervencao[];
  fraseFechamento: string;
}

export interface MindMapNode {
  id: string;
  label: string;
  sublabel?: string;
  cor?: MindMapCor;
  children?: MindMapNode[];
}

export interface ImagemSugestaoRaw {
  titulo: string;
  legenda: string;
  relacaoComTema: string;
  promptVisual: string;
}

export interface ImagemSugestao extends ImagemSugestaoRaw {
  imageUrl: string;
  isAiGenerated: boolean;
}

export interface EnemPlanoRedacao {
  tema: string;
  eixoTematico: string;
  recorteTematico: string;
  palavrasChave: PalavraChave[];
  conceitos: Conceito[];
  mapaMental: MindMapNode;
  estruturaEnem: {
    introducao: BlocoIntroducao;
    d1: BlocoDesenvolvimento;
    d2: BlocoDesenvolvimento;
    conclusao: BlocoConclusao;
  };
  imagens: ImagemSugestao[];
  modoDemo: boolean;
}

export type NoteTag =
  | "Tese"
  | "Argumento"
  | "Repertório"
  | "Intervenção"
  | "Conceito"
  | "Palavra-chave"
  | "Nota livre";

export interface NotebookNote {
  id: string;
  titulo: string;
  conteudo: string;
  tag: NoteTag;
  criadaEm: string;
}

export interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: string[];
}

export interface SavedNotebook {
  id: string;
  updatedAt: string;
  plano: EnemPlanoRedacao;
  notes: NotebookNote[];
  chat: ChatTurn[];
}

export type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };
