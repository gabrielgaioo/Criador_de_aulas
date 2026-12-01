import { GoogleGenAI } from "@google/genai";
import { EnemPlanoRedacao } from "../types/enem";
import { parseAiPlanoPayload } from "./enem-validation";
import { buildThematicSvgDataUrl } from "./svg-illustrations";

const SYSTEM_PROMPT = `Você é um professor especialista em Redação do ENEM com foco em rigor pedagógico.
Dado um tema de redação, devolva EXCLUSIVAMENTE um JSON válido (sem markdown, sem comentários) seguindo exatamente a estrutura abaixo em português do Brasil:

{
  "tema": "string",
  "eixoTematico": "string (ex: Educação, Tecnologia, Meio Ambiente, Saúde Pública, Cidadania)",
  "recorteTematico": "string (explicação objetiva do recorte específico exigido pelo tema)",
  "palavrasChave": [
    {
      "termo": "string",
      "categoria": "Eixo Temático" | "Causa" | "Consequência" | "Ação",
      "comoUsar": "string"
    }
  ],
  "conceitos": [
    {
      "nome": "string",
      "area": "string",
      "definicao": "string",
      "aplicacaoNoTema": "string"
    }
  ],
  "mapaMental": {
    "id": "root",
    "label": "Tema resumido (máx 45 chars)",
    "sublabel": "Tema Central ENEM",
    "cor": "indigo",
    "children": [
      {
        "id": "intro",
        "label": "Introdução",
        "sublabel": "Contextualização + Tese",
        "cor": "sky",
        "children": [
          { "id": "intro-rep", "label": "string", "sublabel": "string", "cor": "sky" },
          { "id": "intro-tese", "label": "string", "sublabel": "string", "cor": "sky" }
        ]
      },
      {
        "id": "d1",
        "label": "Desenvolvimento 1 (D1)",
        "sublabel": "string (eixo do D1)",
        "cor": "emerald",
        "children": [
          { "id": "d1-arg", "label": "string", "sublabel": "string", "cor": "emerald" },
          { "id": "d1-rep", "label": "string", "sublabel": "string", "cor": "emerald" }
        ]
      },
      {
        "id": "d2",
        "label": "Desenvolvimento 2 (D2)",
        "sublabel": "string (eixo do D2)",
        "cor": "amber",
        "children": [
          { "id": "d2-arg", "label": "string", "sublabel": "string", "cor": "amber" },
          { "id": "d2-rep", "label": "string", "sublabel": "string", "cor": "amber" }
        ]
      },
      {
        "id": "conc",
        "label": "Conclusão",
        "sublabel": "Intervenção (5 elementos)",
        "cor": "rose",
        "children": [
          { "id": "conc-ag", "label": "string", "sublabel": "Agente", "cor": "rose" },
          { "id": "conc-ac", "label": "string", "sublabel": "Ação e Meio", "cor": "rose" },
          { "id": "conc-ef", "label": "string", "sublabel": "Efeito e Detalhamento", "cor": "rose" }
        ]
      }
    ]
  },
  "estruturaEnem": {
    "introducao": {
      "contextualizacao": "string",
      "problemaCentral": "string",
      "teseSugerida": "string",
      "palavrasChave": ["string"],
      "repertorioAbertura": {
        "titulo": "string",
        "tipo": "Filosofia/Sociologia" | "Literatura/Arte" | "História" | "Legislação" | "Dados/Atualidades" | "Cinema/Cultura Pop",
        "autorOuFonte": "string",
        "resumo": "string",
        "comoConectar": "string",
        "indicadoPara": "Introdução",
        "precisaVerificacao": false
      }
    },
    "d1": {
      "titulo": "string",
      "ideiaCentral": "string",
      "argumentos": [
        {
          "titulo": "string",
          "causa": "string",
          "consequencia": "string",
          "desenvolvimentoSugerido": "string"
        }
      ],
      "repertorios": [
        {
          "titulo": "string",
          "tipo": "Filosofia/Sociologia" | "Literatura/Arte" | "História" | "Legislação" | "Dados/Atualidades" | "Cinema/Cultura Pop",
          "autorOuFonte": "string",
          "resumo": "string",
          "comoConectar": "string",
          "indicadoPara": "D1",
          "precisaVerificacao": false
        }
      ],
      "conceitosRelacionados": ["string"],
      "palavrasChave": ["string"]
    },
    "d2": {
      "titulo": "string",
      "ideiaCentral": "string",
      "argumentos": [
        {
          "titulo": "string",
          "causa": "string",
          "consequencia": "string",
          "desenvolvimentoSugerido": "string"
        }
      ],
      "repertorios": [
        {
          "titulo": "string",
          "tipo": "Filosofia/Sociologia" | "Literatura/Arte" | "História" | "Legislação" | "Dados/Atualidades" | "Cinema/Cultura Pop",
          "autorOuFonte": "string",
          "resumo": "string",
          "comoConectar": "string",
          "indicadoPara": "D2",
          "precisaVerificacao": false
        }
      ],
      "conceitosRelacionados": ["string"],
      "palavrasChave": ["string"]
    },
    "conclusao": {
      "retomadaTese": "string",
      "propostasIntervencao": [
        {
          "titulo": "string",
          "agente": "string",
          "acao": "string",
          "meioModo": "string",
          "efeitoFinalidade": "string",
          "detalhamento": "string",
          "paragrafoModelo": "string"
        }
      ],
      "fraseFechamento": "string"
    }
  },
  "imagens": [
    {
      "titulo": "string",
      "legenda": "string",
      "relacaoComTema": "string",
      "promptVisual": "string (em inglês, descrevendo uma ilustração editorial clara e sem texto)"
    }
  ]
}

Regras pedagógicas obrigatórias:
- Gere pelo menos 6 palavras-chave, 4 conceitos, 2 argumentos e 2 repertórios no D1, 2 argumentos e 2 repertórios no D2, 2 propostas de intervenção completas (com os 5 elementos do ENEM explícitos) na Conclusão, e 4 sugestões de imagens.
- Não invente dados estatísticos, porcentagens, leis, citações literais, autores, obras ou fontes.
- Marque "precisaVerificacao": true em qualquer repertório que mencione dados, pesquisas, legislação específica ou eventos recentes que a professora deva conferir antes da aula.
- Diferencie fatos consolidados de sugestões argumentativas e explique sempre a conexão entre repertório e tema.
- Não prometa nota, aprovação ou desempenho garantido.`;

export type GenerationOutcome =
  | { ok: true; plano: EnemPlanoRedacao }
  | { ok: false; error: string; status: number };

async function tryGenerateImage(ai: GoogleGenAI, prompt: string): Promise<string | null> {
  try {
    const res = await ai.models.generateImages({
      model: "imagen-3.0-generate-002",
      prompt,
      config: { numberOfImages: 1, aspectRatio: "16:9" },
    });
    const b64 = res.generatedImages?.[0]?.image?.imageBytes;
    return b64 ? `data:image/png;base64,${b64}` : null;
  } catch {
    return null;
  }
}

export async function generateEnemPlanoWithGemini(
  tema: string,
  apiKey: string
): Promise<GenerationOutcome> {
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Tema da redação ENEM: "${tema}"`,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      temperature: 0.6,
    },
  });

  const rawText = response.text;
  if (!rawText) {
    return { ok: false, error: "A IA retornou uma resposta vazia. Tente novamente.", status: 502 };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: "A IA retornou um formato inválido. Tente gerar novamente.",
      status: 502,
    };
  }

  const validated = parseAiPlanoPayload(parsedJson, tema);
  if (!validated.ok) {
    return {
      ok: false,
      error: `Resposta incompleta da IA (${validated.error}). Tente novamente.`,
      status: 502,
    };
  }

  const imagens = await Promise.all(
    validated.value.imagens.map(async (img, idx) => {
      const aiUrl = await tryGenerateImage(ai, img.promptVisual);
      return {
        ...img,
        imageUrl:
          aiUrl ??
          buildThematicSvgDataUrl(
            img.titulo,
            img.legenda,
            idx === 0 ? "Tema ENEM" : idx === 3 ? "Intervenção" : `Repertório D${idx}`,
            idx
          ),
        isAiGenerated: Boolean(aiUrl),
      };
    })
  );

  return {
    ok: true,
    plano: {
      ...validated.value,
      imagens,
      modoDemo: false,
    },
  };
}
