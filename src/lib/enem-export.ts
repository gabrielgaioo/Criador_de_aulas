import type { EnemPlanoRedacao } from "../types/enem";

export function formatMarkdownExport(plano: EnemPlanoRedacao): string {
  const { introducao, d1, d2, conclusao } = plano.estruturaEnem;
  return `# Redação ENEM: ${plano.tema}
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
- **Repertório de abertura:** ${introducao.repertorioAbertura.titulo} (${introducao.repertorioAbertura.autorOuFonte}) — ${introducao.repertorioAbertura.comoConectar}

## Desenvolvimento 1 (D1) — ${d1.titulo}
${d1.ideiaCentral}
${d1.argumentos.map((a) => `- **${a.titulo}:** ${a.desenvolvimentoSugerido}`).join("\n")}

## Desenvolvimento 2 (D2) — ${d2.titulo}
${d2.ideiaCentral}
${d2.argumentos.map((a) => `- **${a.titulo}:** ${a.desenvolvimentoSugerido}`).join("\n")}

## Conclusão
- **Retomada:** ${conclusao.retomadaTese}
${conclusao.propostasIntervencao.map((p) => `### ${p.titulo}\n${p.paragrafoModelo}`).join("\n\n")}
- **Fechamento:** ${conclusao.fraseFechamento}
`;
}
