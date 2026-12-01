export interface PalavraChave {
  termo: string;
  categoria: "Eixo Temático" | "Causa" | "Consequência" | "Ação";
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
  tipo: "Filosofia/Sociologia" | "Literatura/Arte" | "História" | "Legislação" | "Dados/Atualidades" | "Cinema/Cultura Pop";
  autorOuFonte: string;
  resumo: string;
  comoConectar: string;
  indicadoPara: "Introdução" | "D1" | "D2";
}

export interface BlocoIntroducao {
  contextualizacao: string;
  problemaCentral: string;
  teseSugerida: string;
  palavrasChave: string[];
  repertorioAbertura: Repertorio;
}

export interface BlocoDesenvolvimento {
  titulo: string;
  ideiaCentral: string;
  argumentos: {
    titulo: string;
    causa: string;
    consequencia: string;
    desenvolvimentoSugerido: string;
  }[];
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
  cor?: "indigo" | "emerald" | "amber" | "rose" | "sky" | "violet";
  children?: MindMapNode[];
}

export interface ImagemSugestao {
  titulo: string;
  legenda: string;
  relacaoComTema: string;
  promptVisual: string;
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
