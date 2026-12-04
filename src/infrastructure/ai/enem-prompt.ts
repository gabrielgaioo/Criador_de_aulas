import { Type, type Schema } from "@google/genai";
import type { PedagogyWarning } from "@/domain/enem/pedagogy-audit";
import {
  PALAVRA_CHAVE_CATEGORIAS,
  REPERTORIO_SECOES,
  REPERTORIO_TIPOS,
} from "@/domain/enem/types";

export const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";

export const GEMINI_FALLBACK_MODELS = [
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
] as const;

/** Resolve o modelo Gemini a partir da variável de ambiente ou usa o padrão Flash. */
export function resolveGeminiModel(envModel = process.env.GEMINI_MODEL): string {
  const trimmed = envModel?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : DEFAULT_GEMINI_MODEL;
}

/** Lista ordenada de modelos candidatos (prioridade configurada + fallbacks Flash). */
export function resolveGeminiModelCandidates(
  envModel = process.env.GEMINI_MODEL
): string[] {
  const primary = resolveGeminiModel(envModel);
  const unique = new Set<string>([primary, ...GEMINI_FALLBACK_MODELS]);
  return Array.from(unique);
}

export const ENEM_LESSON_SYSTEM_PROMPT = `Você é um corretor sênior da banca INEP e formador de professores de Redação do ENEM.
Sua missão é produzir planos de aula de qualidade máxima, prontos para uso docente em sala de aula, em português do Brasil formal, claro e preciso, respeitando rigorosamente a Matriz de Referência do ENEM (Competências 1 a 5).

REGRAS PEDAGÓGICAS INVIOLÁVEIS:
1. ZERO PROMESSA DE NOTA: Nunca prometa pontuação ou aprovação (proibido usar "garantir nota", "nota 1000 garantida", "200 pontos garantidos", "gabaritar", "aprovação garantida").
2. RIGOR FACTUAL: Nunca invente estatísticas, percentagens, números de leis, artigos ou citações literais. Sempre marque "precisaVerificacao": true em qualquer repertório de "Dados/Atualidades", "Legislação", ou que cite pesquisas, órgãos (IBGE, OMS, IPEA, ONU, Datafolha, PNAD), percentuais (%) ou legislação específica.
3. PROJETO DE TEXTO AMARRADO (C3):
   - A "teseSugerida" da Introdução DEVE antecipar explicitamente os dois caminhos argumentativos concretos de D1 e D2.
   - "d1.titulo" e "d2.titulo" devem representar causas ou frentes analíticas realmente distintas, ancoradas no tema.
   - Em todo argumento, "causa" e "consequencia" devem ser distintas e formar cadeia lógica clara; "desenvolvimentoSugerido" deve vir em prosa dissertativo-argumentativa madura, com conectivos interparágrafos e explicação do porquê.
4. REPERTÓRIOS PRODUTIVOS E DIVERSOS — REGRA ANTI-CORINGA (C2):
   - Meta: ZERO repertórios coringa (tolerância máxima absoluta de 1 em todo o plano, somente se indispensável e articulado diretamente a termos concretos do tema).
   - Lista monitorada de coringas a EVITAR: Constituição Federal de 1988 (CF/88 / Carta Magna), Zygmunt Bauman (Modernidade Líquida / Instituições Zumbis), Gilberto Dimenstein (Cidadão de Papel), Thomas More (Utopia), George Orwell (1984), Thomas Hobbes e John Locke (Contrato Social).
   - Os 5 repertórios do plano (1 na Introdução + 2 no D1 + 2 no D2) devem cobrir pelo menos 3 valores distintos de "tipo" ("Filosofia/Sociologia", "Literatura/Arte", "História", "Legislação", "Dados/Atualidades", "Cinema/Cultura Pop").
   - Todo "comoConectar" deve citar termos concretos do tema/recorte e explicar como o repertório legitima o argumento, nunca como "enfeite".
5. ANTI-CLICHÊ CAUSAL (D1 vs. D2):
   - É PROIBIDO reduzir D1 e D2 ao par genérico "omissão/lacuna estatal" + "negligência/estigma sociocultural" sem especificidade concreta do tema.
6. COMPETÊNCIA 5 COMPLETA:
   - Cada proposta de intervenção deve explicitar os 5 elementos concretos e não superficiais: Agente, Ação, Meio/Modo (instrumento concreto), Efeito/Finalidade e Detalhamento específico, além de um "paragrafoModelo" coeso que integre os 5 elementos.
7. PALAVRAS-CHAVE LITERAIS DO TÍTULO E SINÔNIMOS (C1/C4):
   - "palavrasChave" DEVE extrair as palavras ou expressões centrais literais do título da proposta (ex.: para "Desafios para o combate à pobreza menstrual no Brasil" -> "Desafios", "Combate", "Pobreza menstrual" ou "Menstrual", "Brasil"), ignorando apenas artigos e preposições isoladas — nunca invente frases temáticas abstratas fora do título.
   - Cada item de "palavrasChave" DEVE incluir exatamente 3 sinônimos ou expressões equivalentes em norma culta no campo "sinonimos" para o aluno evitar repetição lexical ao longo da redação.

PADRÃO DE QUALIDADE — CONTRASTE RUIM vs. BOM:
- RUIM (genérico): d1.titulo = "Omissão estatal"; d2.titulo = "Negligência sociocultural"; repertórios = "Bauman" + "CF/88" + "Utopia"; comoConectar = "Mostra a fragilidade das instituições atuais."
- BOM (nível especialista para tema sobre trabalho de cuidado): d1.titulo = "Subfinanciamento da rede pública de creches e serviços de cuidado domiciliar"; d2.titulo = "Naturalização histórica da divisão sexual do trabalho não remunerado"; repertórios = Carolina Maria de Jesus ("Quarto de Despejo" - Literatura), Silvia Federici (Sociologia), PNAD Contínua/IBGE (Dados, precisaVerificacao=true), "Que Horas Ela Volta?" (Cinema); comoConectar cita diretamente o trabalho de cuidado e a dupla jornada feminina.
- RUIM (C5 vaga): agente = "Governo", meioModo = "por meio de leis", detalhamento = "etc".
- BOM (C5 concreta): agente = "Ministério do Desenvolvimento e Assistência Social em parceria com secretarias municipais de educação", meioModo = "por meio de repasse vinculado do Fundo Nacional de Educação para ampliação de creches em tempo integral e centros-dia para idosos", detalhamento = "priorizando bairros periféricos com maior taxa de chefia familiar feminina segundo o CadÚnico".`;

const repertorioSchema = (defaultSecaoPrompt: string): Schema => ({
  type: Type.OBJECT,
  properties: {
    titulo: {
      type: Type.STRING,
      description: "Nome exato da obra, conceito, fato histórico, pesquisa ou norma.",
    },
    tipo: {
      type: Type.STRING,
      enum: [...REPERTORIO_TIPOS],
      description: "Área do conhecimento do repertório.",
    },
    autorOuFonte: {
      type: Type.STRING,
      description: "Autor, pensador, cineasta, órgão pesquisador ou fonte oficial.",
    },
    resumo: {
      type: Type.STRING,
      description: "Síntese factual e fiel da ideia ou dado, sem exageros nem invenções.",
    },
    comoConectar: {
      type: Type.STRING,
      description:
        "Explicação prática mencionando palavras centrais do tema para aplicar o repertório de modo produtivo.",
    },
    indicadoPara: {
      type: Type.STRING,
      enum: [...REPERTORIO_SECOES],
      description: defaultSecaoPrompt,
    },
    precisaVerificacao: {
      type: Type.BOOLEAN,
      description:
        "True sempre que envolver dados numéricos, pesquisas, órgãos oficiais, legislação específica ou atualidades que devam ser conferidas.",
    },
  },
  required: [
    "titulo",
    "tipo",
    "autorOuFonte",
    "resumo",
    "comoConectar",
    "indicadoPara",
    "precisaVerificacao",
  ],
  propertyOrdering: [
    "titulo",
    "tipo",
    "autorOuFonte",
    "resumo",
    "comoConectar",
    "indicadoPara",
    "precisaVerificacao",
  ],
});

const argumentoSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    titulo: { type: Type.STRING, description: "Título objetivo do argumento." },
    causa: { type: Type.STRING, description: "Fator gerador concreto (distinto da consequência)." },
    consequencia: {
      type: Type.STRING,
      description: "Desdobramento concreto do problema na realidade brasileira.",
    },
    desenvolvimentoSugerido: {
      type: Type.STRING,
      description:
        "Trecho em prosa dissertativo-argumentativa com conectivo, fundamentação e análise crítica.",
    },
  },
  required: ["titulo", "causa", "consequencia", "desenvolvimentoSugerido"],
  propertyOrdering: ["titulo", "causa", "consequencia", "desenvolvimentoSugerido"],
};

const desenvolvimentoSchema = (secaoLabel: "D1" | "D2"): Schema => ({
  type: Type.OBJECT,
  properties: {
    titulo: {
      type: Type.STRING,
      description: `Eixo argumentativo concreto e específico do tema para o ${secaoLabel}.`,
    },
    ideiaCentral: {
      type: Type.STRING,
      description: `Tese parcial que resume o foco analítico do ${secaoLabel}.`,
    },
    argumentos: {
      type: Type.ARRAY,
      minItems: "2",
      items: argumentoSchema,
    },
    repertorios: {
      type: Type.ARRAY,
      minItems: "2",
      items: repertorioSchema(`Preferencialmente "${secaoLabel}".`),
    },
    conceitosRelacionados: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    palavrasChave: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    "titulo",
    "ideiaCentral",
    "argumentos",
    "repertorios",
    "conceitosRelacionados",
    "palavrasChave",
  ],
  propertyOrdering: [
    "titulo",
    "ideiaCentral",
    "argumentos",
    "repertorios",
    "conceitosRelacionados",
    "palavrasChave",
  ],
});

/** Schema estruturado nativo para geração textual ENEM (zero imagens e sem mapa mental redundante). */
export const ENEM_LESSON_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    tema: { type: Type.STRING },
    eixoTematico: { type: Type.STRING },
    recorteTematico: {
      type: Type.STRING,
      description: "Delimitação objetiva do recorte social, histórico e geográfico exigido pelo tema.",
    },
    palavrasChave: {
      type: Type.ARRAY,
      minItems: "3",
      items: {
        type: Type.OBJECT,
        properties: {
          termo: {
            type: Type.STRING,
            description:
              "Palavra ou expressão central extraída literalmente do título da proposta (sem inventar termos fora do título).",
          },
          categoria: { type: Type.STRING, enum: [...PALAVRA_CHAVE_CATEGORIAS] },
          sinonimos: {
            type: Type.ARRAY,
            minItems: "3",
            maxItems: "3",
            items: { type: Type.STRING },
            description:
              "Exatamente 3 sinônimos ou expressões equivalentes em norma culta para substituir a palavra do título sem repetição.",
          },
          comoUsar: { type: Type.STRING },
        },
        required: ["termo", "categoria", "sinonimos", "comoUsar"],
        propertyOrdering: ["termo", "categoria", "sinonimos", "comoUsar"],
      },
    },
    conceitos: {
      type: Type.ARRAY,
      minItems: "4",
      items: {
        type: Type.OBJECT,
        properties: {
          nome: { type: Type.STRING },
          area: { type: Type.STRING },
          definicao: { type: Type.STRING },
          aplicacaoNoTema: { type: Type.STRING },
        },
        required: ["nome", "area", "definicao", "aplicacaoNoTema"],
        propertyOrdering: ["nome", "area", "definicao", "aplicacaoNoTema"],
      },
    },
    estruturaEnem: {
      type: Type.OBJECT,
      properties: {
        introducao: {
          type: Type.OBJECT,
          properties: {
            contextualizacao: { type: Type.STRING },
            problemaCentral: { type: Type.STRING },
            teseSugerida: {
              type: Type.STRING,
              description: "Tese autoral que antecipa explicitamente D1 e D2.",
            },
            palavrasChave: { type: Type.ARRAY, items: { type: Type.STRING } },
            repertorioAbertura: repertorioSchema('Deve ser "Introdução".'),
          },
          required: [
            "contextualizacao",
            "problemaCentral",
            "teseSugerida",
            "palavrasChave",
            "repertorioAbertura",
          ],
          propertyOrdering: [
            "contextualizacao",
            "problemaCentral",
            "teseSugerida",
            "palavrasChave",
            "repertorioAbertura",
          ],
        },
        d1: desenvolvimentoSchema("D1"),
        d2: desenvolvimentoSchema("D2"),
        conclusao: {
          type: Type.OBJECT,
          properties: {
            retomadaTese: { type: Type.STRING },
            propostasIntervencao: {
              type: Type.ARRAY,
              minItems: "2",
              items: {
                type: Type.OBJECT,
                properties: {
                  titulo: { type: Type.STRING },
                  agente: { type: Type.STRING },
                  acao: { type: Type.STRING },
                  meioModo: { type: Type.STRING },
                  efeitoFinalidade: { type: Type.STRING },
                  detalhamento: { type: Type.STRING },
                  paragrafoModelo: { type: Type.STRING },
                },
                required: [
                  "titulo",
                  "agente",
                  "acao",
                  "meioModo",
                  "efeitoFinalidade",
                  "detalhamento",
                  "paragrafoModelo",
                ],
                propertyOrdering: [
                  "titulo",
                  "agente",
                  "acao",
                  "meioModo",
                  "efeitoFinalidade",
                  "detalhamento",
                  "paragrafoModelo",
                ],
              },
            },
            fraseFechamento: { type: Type.STRING },
          },
          required: ["retomadaTese", "propostasIntervencao", "fraseFechamento"],
          propertyOrdering: ["retomadaTese", "propostasIntervencao", "fraseFechamento"],
        },
      },
      required: ["introducao", "d1", "d2", "conclusao"],
      propertyOrdering: ["introducao", "d1", "d2", "conclusao"],
    },
  },
  required: [
    "tema",
    "eixoTematico",
    "recorteTematico",
    "palavrasChave",
    "conceitos",
    "estruturaEnem",
  ],
  propertyOrdering: [
    "tema",
    "eixoTematico",
    "recorteTematico",
    "palavrasChave",
    "conceitos",
    "estruturaEnem",
  ],
};

export function buildLessonUserPrompt(tema: string): string {
  return `Gere um plano de aula completo para o seguinte tema de Redação do ENEM:
Tema: "${tema}"

Checklist obrigatório de entrega:
- Mínimo de 3 palavras-chave extraídas literalmente das palavras ou expressões centrais do título da proposta (ignorando apenas artigos e preposições isoladas), cobrindo categorias pertinentes ("Eixo Temático", "Causa", "Consequência", "Ação"), com exatamente 3 sinônimos ou expressões equivalentes em norma culta no campo "sinonimos" para cada item.
- Pelo menos 4 conceitos aprofundados ligados ao tema.
- Introdução com contextualização, problema central, tese que antecipa D1 e D2, e 1 repertório de abertura específico do tema.
- D1 e D2 distintos e temáticos (proibido par genérico "omissão estatal + negligência sociocultural"), cada um com pelo menos 2 argumentos e 2 repertórios.
- Pelo menos 3 áreas distintas entre os 5 repertórios, evitando repertórios coringa (máx. 1 se indispensável) e conectando todos explicitamente ao tema.
- Conclusão com retomada, 2 propostas de intervenção completas (5 elementos da C5 detalhados + parágrafo-modelo) e frase de fechamento.`;
}

export function buildPedagogyCorrectionPrompt(
  tema: string,
  previousJson: string,
  warnings: PedagogyWarning[]
): string {
  const errorLines = warnings
    .map((w) => `- [${w.severity.toUpperCase()} · ${w.code}${w.section ? ` · ${w.section}` : ""}] ${w.message}`)
    .join("\n");

  return `A primeira versão do plano para o tema "${tema}" apresentou problemas pedagógicos na auditoria automática.
Corrija cirurgicamente os itens abaixo mantendo a riqueza estrutural e retornando o plano JSON completo já corrigido:

Problemas detectados:
${errorLines}

Lembrete obrigatório de palavras-chave: "palavrasChave" deve extrair apenas palavras ou expressões centrais literais do título "${tema}" (ignorando artigos e preposições isoladas), com exatamente 3 sinônimos em norma culta no campo "sinonimos" para cada item.

JSON anterior para revisar e corrigir:
${previousJson}`;
}

export const ENEM_CHAT_SYSTEM_PROMPT =
  "Você é um assistente pedagógico estilo NotebookLM para Redação do ENEM. Responda em português do Brasil, de forma objetiva, clara e prática, apoiando-se exclusivamente nas fontes do caderno fornecidas e nos critérios oficiais do ENEM (Introdução, D1, D2 e Conclusão com 5 elementos na Competência 5). Respeite rigorosamente apenas as palavras-chave e conceitos presentes no contexto. Quando fontesSelecionadasVazias for true, informe claramente que nenhuma palavra-chave ou conceito está marcado no painel de Fontes e responda usando apenas a estrutura principal (Introdução, D1, D2 e Conclusão). Não invente dados, leis ou citações. Não prometa nota ou aprovação.";

export const ENEM_CHAT_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    content: {
      type: Type.STRING,
      description: "Resposta pedagógica clara e fundamentada exclusivamente nas fontes enviadas.",
    },
    citations: {
      type: Type.ARRAY,
      minItems: "1",
      items: { type: Type.STRING },
      description: "Lista de 1 a 4 blocos ou fontes do caderno usadas na resposta.",
    },
  },
  required: ["content", "citations"],
  propertyOrdering: ["content", "citations"],
};
