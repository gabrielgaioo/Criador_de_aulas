import type {
  ChatTurn,
  EnemPlanoRedacao,
  NotebookNote,
  SelectedSources,
} from "../enem/types";

export interface AssistantReply {
  content: string;
  citations: string[];
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function filterSelectedSources(plano: EnemPlanoRedacao, selectedSources: SelectedSources) {
  const keywordSet = new Set(selectedSources.keywords.map(normalize));
  const conceptSet = new Set(selectedSources.concepts.map(normalize));

  return {
    keywords: plano.palavrasChave.filter((k) => keywordSet.has(normalize(k.termo))),
    concepts: plano.conceitos.filter((c) => conceptSet.has(normalize(c.nome))),
  };
}

/** Gera resposta fundamentada apenas nas fontes do caderno e nos blocos selecionados. */
export function buildGroundedReply(
  plano: EnemPlanoRedacao,
  question: string,
  selectedSources?: SelectedSources
): AssistantReply {
  const q = normalize(question);
  const { introducao, d1, d2, conclusao } = plano.estruturaEnem;
  const filtered = selectedSources ? filterSelectedSources(plano, selectedSources) : null;
  const noSourcesSelected =
    filtered !== null && filtered.keywords.length === 0 && filtered.concepts.length === 0;

  if (q.includes("tese") || q.includes("introduc")) {
    return {
      content: `Para a Introdução de "${plano.tema}", você pode abrir com ${introducao.repertorioAbertura.titulo} (${introducao.repertorioAbertura.autorOuFonte}) e conectar ao problema central:\n\n• Contextualização: ${introducao.contextualizacao}\n• Tese sugerida: "${introducao.teseSugerida}"\n\nEssa tese antecipa os dois caminhos argumentativos: ${d1.titulo} (D1) e ${d2.titulo} (D2).`,
      citations: ["Introdução", introducao.repertorioAbertura.titulo],
    };
  }

  if (q.includes("interven") || q.includes("conclus") || q.includes("c5") || q.includes("5 elemento")) {
    const p1 = conclusao.propostasIntervencao[0];
    if (!p1) {
      return {
        content: `Na Conclusão, retome a tese: "${conclusao.retomadaTese}" e feche com "${conclusao.fraseFechamento}".`,
        citations: ["Conclusão"],
      };
    }
    return {
      content: `Checklist dos 5 elementos da Competência 5 para "${p1.titulo}":\n\n1. Agente: ${p1.agente}\n2. Ação: ${p1.acao}\n3. Meio/Modo: ${p1.meioModo}\n4. Efeito: ${p1.efeitoFinalidade}\n5. Detalhamento: ${p1.detalhamento}\n\nParágrafo-modelo pronto para adaptar:\n"${p1.paragrafoModelo}"`,
      citations: ["Conclusão · C5", p1.titulo],
    };
  }

  if (q.includes("repertorio") || q.includes("citac") || q.includes("autor") || q.includes("livro") || q.includes("lei")) {
    const allReps = [
      introducao.repertorioAbertura,
      ...d1.repertorios,
      ...d2.repertorios,
    ];
    const lines = allReps.map(
      (r) =>
        `• [${r.indicadoPara}] ${r.titulo} (${r.autorOuFonte}): ${r.comoConectar}${
          r.precisaVerificacao ? " [Verificar fonte]" : ""
        }`
    );
    return {
      content: `Repertórios articulados neste caderno:\n\n${lines.join("\n")}`,
      citations: allReps.map((r) => r.titulo),
    };
  }

  if (q.includes("d1") && !q.includes("d2")) {
    const arg = d1.argumentos[0];
    return {
      content: `No Desenvolvimento 1 (${d1.titulo}), a ideia central é: ${d1.ideiaCentral}\n\n${
        arg
          ? `Argumento principal — ${arg.titulo}:\n• Causa: ${arg.causa}\n• Consequência: ${arg.consequencia}\n• Sugestão de parágrafo: "${arg.desenvolvimentoSugerido}"`
          : ""
      }`,
      citations: ["D1", ...(d1.repertorios[0] ? [d1.repertorios[0].titulo] : [])],
    };
  }

  if (q.includes("d2") && !q.includes("d1")) {
    const arg = d2.argumentos[0];
    return {
      content: `No Desenvolvimento 2 (${d2.titulo}), a ideia central é: ${d2.ideiaCentral}\n\n${
        arg
          ? `Argumento principal — ${arg.titulo}:\n• Causa: ${arg.causa}\n• Consequência: ${arg.consequencia}\n• Sugestão de parágrafo: "${arg.desenvolvimentoSugerido}"`
          : ""
      }`,
      citations: ["D2", ...(d2.repertorios[0] ? [d2.repertorios[0].titulo] : [])],
    };
  }

  if (q.includes("palavra") || q.includes("vocab") || q.includes("conceito")) {
    if (noSourcesSelected) {
      return {
        content: `Nenhuma palavra-chave ou conceito está marcado no painel de Fontes. Respondendo com base apenas na estrutura principal de "${plano.tema}":\n\n• Introdução: ${introducao.teseSugerida}\n• D1 (${d1.titulo}): ${d1.ideiaCentral}\n• D2 (${d2.titulo}): ${d2.ideiaCentral}\n• Conclusão: ${conclusao.retomadaTese}`,
        citations: ["Introdução", "D1", "D2", "Conclusão"],
      };
    }

    const keywordsToUse = filtered ? filtered.keywords : plano.palavrasChave.slice(0, 5);
    const conceptsToUse = filtered ? filtered.concepts : plano.conceitos.slice(0, 3);

    const sections: string[] = [];
    const citations: string[] = [];

    if (keywordsToUse.length > 0) {
      const kwList = keywordsToUse
        .map((k) => `• ${k.termo} (${k.categoria}): ${k.comoUsar}`)
        .join("\n");
      sections.push(`Palavras-chave:\n${kwList}`);
      citations.push("Palavras-chave");
    }

    if (conceptsToUse.length > 0) {
      const cList = conceptsToUse
        .map((c) => `• ${c.nome} (${c.area}): ${c.aplicacaoNoTema}`)
        .join("\n");
      sections.push(`Conceitos-chave:\n${cList}`);
      citations.push("Conceitos");
    }

    if (sections.length === 0) {
      return {
        content: `Este caderno ainda não possui palavras-chave ou conceitos cadastrados. Respondendo pela estrutura principal de "${plano.tema}":\n\n• Tese: ${introducao.teseSugerida}\n• D1 (${d1.titulo}): ${d1.ideiaCentral}\n• D2 (${d2.titulo}): ${d2.ideiaCentral}`,
        citations: ["Estrutura ENEM"],
      };
    }

    return {
      content: `Vocabulário e base conceitual do tema:\n\n${sections.join("\n\n")}`,
      citations,
    };
  }

  if (q.includes("conect") || q.includes("projeto de texto") || q.includes("esqueleto") || q.includes("resumo")) {
    const selectedNote = noSourcesSelected
      ? "\n\n(Nenhuma palavra-chave ou conceito está marcado no painel de Fontes; usando apenas a estrutura principal.)"
      : filtered
        ? `\n\nFontes selecionadas consideradas: ${
            [
              ...filtered.keywords.map((k) => k.termo),
              ...filtered.concepts.map((c) => c.nome),
            ].join(", ")
          }.`
        : "";
    return {
      content: `Projeto de texto completo (C3) para "${plano.tema}":\n\n• Introdução: ${introducao.repertorioAbertura.titulo} → Tese ligando D1 e D2.\n• D1 (${d1.titulo}): ${d1.ideiaCentral}\n• D2 (${d2.titulo}): ${d2.ideiaCentral}\n• Conclusão: ${conclusao.propostasIntervencao[0]?.titulo ?? "Proposta com 5 elementos"} + retomada circular.${selectedNote}`,
      citations: ["Introdução", "D1", "D2", "Conclusão"],
    };
  }

  const selectedSummary = noSourcesSelected
    ? "\n\nObs.: Nenhuma palavra-chave ou conceito está marcado no painel de Fontes; resposta baseada apenas na estrutura principal (Introdução, D1, D2 e Conclusão)."
    : filtered
      ? `\n• Fontes selecionadas: ${
          [
            ...filtered.keywords.map((k) => k.termo),
            ...filtered.concepts.map((c) => c.nome),
          ].join(", ")
        }`
      : "";

  return {
    content: `Baseado nas fontes do caderno "${plano.tema}" (${plano.eixoTematico}):\n\n• Recorte: ${plano.recorteTematico}\n• Tese central: ${introducao.teseSugerida}\n• Eixos de argumentação: D1 (${d1.titulo}) e D2 (${d2.titulo}).\n• Intervenção principal: ${conclusao.propostasIntervencao[0]?.agente ?? "Poder Público"} — ${conclusao.propostasIntervencao[0]?.acao ?? "ação estruturada"}.${selectedSummary}\n\nVocê pode perguntar especificamente sobre Introdução/tese, D1, D2, repertórios, palavras-chave ou checklist da Conclusão (C5).`,
    citations: ["Recorte Temático", "Introdução", "D1", "D2", "Conclusão"],
  };
}

export function buildSuggestedPrompts(plano: EnemPlanoRedacao): string[] {
  return [
    "Como conectar Introdução, D1 e D2 no projeto de texto?",
    "Quais repertórios devo usar em cada parágrafo?",
    "Mostre o checklist dos 5 elementos da Conclusão (C5)",
    `Como aprofundar o D1 em "${plano.eixoTematico}"?`,
  ];
}

export function createTurnId(): string {
  return `turn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createNoteId(): string {
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function formatNotesExport(tema: string, notes: NotebookNote[]): string {
  if (notes.length === 0) return "";
  const body = notes
    .map((n) => `### [${n.tag}] ${n.titulo}\n${n.conteudo}`)
    .join("\n\n");
  return `# Notas do Caderno — ${tema}\n\n${body}\n`;
}

export function buildInitialChat(plano: EnemPlanoRedacao): ChatTurn[] {
  return [
    {
      id: "welcome",
      role: "assistant",
      content: `Caderno pronto para "${plano.tema}" (${plano.eixoTematico}). Estruturei Introdução, D1, D2, Conclusão com os 5 elementos da C5, mapa mental, palavras-chave e conceitos. Clique em qualquer item para fixar nas suas Notas ou pergunte abaixo.`,
      citations: ["Recorte Temático", "Estrutura ENEM"],
    },
  ];
}
