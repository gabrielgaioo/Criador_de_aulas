import type {
  BlocoDesenvolvimento,
  EnemPlanoRedacao,
  MindMapCor,
  MindMapNode,
} from "./types";

function truncateLabel(text: string, max: number, fallback: string): string {
  const clean = text.trim();
  if (clean.length === 0) return fallback;
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 3).trimEnd()}...`;
}

function deriveDesenvolvimentoBranch(
  id: "d1" | "d2",
  label: string,
  sublabelFallback: string,
  cor: MindMapCor,
  bloco: BlocoDesenvolvimento
): MindMapNode {
  const tag = id.toUpperCase();
  const rep0 = bloco.repertorios[0];
  return {
    id,
    label,
    sublabel: truncateLabel(bloco.ideiaCentral, 48, sublabelFallback),
    cor,
    children: [
      {
        id: `${id}-arg`,
        label: truncateLabel(bloco.titulo, 64, `Eixo do ${tag}`),
        sublabel: truncateLabel(
          bloco.argumentos[0]?.titulo ?? bloco.ideiaCentral,
          48,
          `Argumento ${tag}`
        ),
        cor,
      },
      {
        id: `${id}-rep`,
        label: truncateLabel(rep0?.titulo ?? "", 64, `Repertório ${tag}`),
        sublabel: truncateLabel(rep0?.autorOuFonte ?? "", 48, `Fundamentação ${tag}`),
        cor,
      },
    ],
  };
}

/**
 * Deriva deterministicamente a árvore do mapa mental a partir do tema e da estrutura ENEM,
 * mantendo o mapa sempre sincronizado com edições da professora sem consumir tokens da IA.
 */
export function deriveMindMap(
  tema: string,
  estruturaEnem: EnemPlanoRedacao["estruturaEnem"]
): MindMapNode {
  const { introducao, d1, d2, conclusao } = estruturaEnem;
  const p0 = conclusao.propostasIntervencao[0];

  return {
    id: "root",
    label: truncateLabel(tema, 48, "Tema Central ENEM"),
    sublabel: "Tema Central ENEM",
    cor: "indigo",
    children: [
      {
        id: "intro",
        label: "Introdução",
        sublabel: "Contextualização + Tese",
        cor: "sky",
        children: [
          {
            id: "intro-rep",
            label: truncateLabel(
              introducao.repertorioAbertura.titulo,
              64,
              "Repertório de abertura"
            ),
            sublabel: truncateLabel(
              introducao.repertorioAbertura.autorOuFonte,
              48,
              "Abertura"
            ),
            cor: "sky",
          },
          {
            id: "intro-tese",
            label: truncateLabel(introducao.teseSugerida, 64, "Tese central"),
            sublabel: "Tese central",
            cor: "sky",
          },
        ],
      },
      deriveDesenvolvimentoBranch("d1", "Desenvolvimento 1 (D1)", "Eixo D1", "emerald", d1),
      deriveDesenvolvimentoBranch("d2", "Desenvolvimento 2 (D2)", "Eixo D2", "amber", d2),
      {
        id: "conc",
        label: "Conclusão",
        sublabel: "Intervenção (5 elementos)",
        cor: "rose",
        children: [
          {
            id: "conc-ag",
            label: truncateLabel(p0?.agente ?? "", 64, "Agente interventor"),
            sublabel: truncateLabel(p0?.acao ?? "", 48, "Ação proposta (C5)"),
            cor: "rose",
          },
          {
            id: "conc-ef",
            label: truncateLabel(
              p0?.efeitoFinalidade ?? conclusao.retomadaTese,
              64,
              "Finalidade (C5)"
            ),
            sublabel: truncateLabel(p0?.meioModo ?? "", 48, "Meio e detalhamento (C5)"),
            cor: "rose",
          },
        ],
      },
    ],
  };
}
