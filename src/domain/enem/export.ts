import type { BlocoDesenvolvimento, EnemPlanoRedacao, Repertorio } from "./types";

function formatRepertorioLine(rep: Repertorio): string {
  const verifyTag = rep.precisaVerificacao ? " [Verificar fonte]" : "";
  return `- **${rep.titulo}** (${rep.tipo} · ${rep.autorOuFonte}): ${rep.comoConectar}${verifyTag}`;
}

function formatDesenvolvimentoSection(label: string, bloco: BlocoDesenvolvimento): string {
  const argumentosText = bloco.argumentos
    .map(
      (a) =>
        `- **${a.titulo}**\n  - **Causa:** ${a.causa}\n  - **Consequência:** ${a.consequencia}\n  - **Desenvolvimento sugerido:** ${a.desenvolvimentoSugerido}`
    )
    .join("\n");

  const repertoriosText = bloco.repertorios.map(formatRepertorioLine).join("\n");

  return `## ${label} — ${bloco.titulo}
${bloco.ideiaCentral}

### Argumentos
${argumentosText}

### Repertórios
${repertoriosText}`;
}

/** Formata um plano completo de redação ENEM em Markdown estruturado para estudo ou impressão. */
export function formatMarkdownExport(plano: EnemPlanoRedacao): string {
  const { introducao, d1, d2, conclusao } = plano.estruturaEnem;
  const demoNotice = plano.modoDemo
    ? "\n> *Gerado em Modo Demonstração (conteúdo ilustrativo para aula)*\n"
    : "";

  const propostasText = conclusao.propostasIntervencao
    .map(
      (p) => `### ${p.titulo}
- **Agente:** ${p.agente}
- **Ação:** ${p.acao}
- **Meio/Modo:** ${p.meioModo}
- **Efeito/Finalidade:** ${p.efeitoFinalidade}
- **Detalhamento:** ${p.detalhamento}

**Parágrafo-modelo:** ${p.paragrafoModelo}`
    )
    .join("\n\n");

  return `# Redação ENEM: ${plano.tema}${demoNotice}
**Eixo Temático:** ${plano.eixoTematico}
**Recorte:** ${plano.recorteTematico}

## Palavras-chave
${plano.palavrasChave.map((p) => `- **${p.termo}** (${p.categoria}): ${p.comoUsar}`).join("\n")}

## Conceitos
${plano.conceitos.map((c) => `- **${c.nome}** (${c.area}): ${c.definicao} — *Aplicação:* ${c.aplicacaoNoTema}`).join("\n")}

## Introdução
- **Contextualização:** ${introducao.contextualizacao}
- **Problema:** ${introducao.problemaCentral}
- **Tese:** ${introducao.teseSugerida}
- **Repertório de abertura:** ${introducao.repertorioAbertura.titulo} (${introducao.repertorioAbertura.autorOuFonte}) — ${introducao.repertorioAbertura.comoConectar}${introducao.repertorioAbertura.precisaVerificacao ? " [Verificar fonte]" : ""}

${formatDesenvolvimentoSection("Desenvolvimento 1 (D1)", d1)}

${formatDesenvolvimentoSection("Desenvolvimento 2 (D2)", d2)}

## Conclusão
- **Retomada:** ${conclusao.retomadaTese}

${propostasText}

- **Fechamento:** ${conclusao.fraseFechamento}
`;
}
