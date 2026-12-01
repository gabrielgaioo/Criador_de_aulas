import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { buildDemoPlano } from "@/lib/demo-data";
import { buildThematicSvgDataUrl } from "@/lib/svg-illustrations";
import { EnemPlanoRedacao } from "@/types/enem";

const SYSTEM_PROMPT = `Você é um professor especialista em Redação do ENEM (nota 1000).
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
        "indicadoPara": "Introdução"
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
          "indicadoPara": "D1"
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
          "indicadoPara": "D2"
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

Regras:
- Gere pelo menos 6 palavras-chave, 4 conceitos, 2 argumentos e 2 repertórios no D1, 2 argumentos e 2 repertórios no D2, 2 propostas de intervenção completas (com os 5 elementos do ENEM explícitos) na Conclusão, e 4 sugestões de imagens.
- Todos os repertórios devem ser reais, legitimados e produtivos para o tema.`;

async function tryGenerateImage(ai: GoogleGenAI, prompt: string): Promise<string | null> {
  try {
    const res = await ai.models.generateImages({
      model: "imagen-3.0-generate-002",
      prompt,
      config: { numberOfImages: 1, aspectRatio: "16:9" },
    });
    const b64 = res.generatedImages?.[0]?.image?.imageBytes;
    if (b64) {
      return `data:image/png;base64,${b64}`;
    }
  } catch {
    // Fallback to thematic SVG illustration when image generation model is unavailable
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const tema = typeof body?.tema === "string" ? body.tema.trim() : "";

    if (tema.length < 4) {
      return NextResponse.json(
        { error: "Digite um tema de redação com pelo menos 4 caracteres." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(buildDemoPlano(tema));
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Tema da redação ENEM: "${tema}"`,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("Resposta vazia da API Gemini.");
    }

    const parsed = JSON.parse(rawText) as Omit<EnemPlanoRedacao, "modoDemo">;

    const imagensComUrl = await Promise.all(
      (parsed.imagens || []).slice(0, 4).map(async (img, idx) => {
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

    const resultado: EnemPlanoRedacao = {
      ...parsed,
      tema,
      imagens: imagensComUrl,
      modoDemo: false,
    };

    return NextResponse.json(resultado);
  } catch (err) {
    console.error("Erro em /api/gerar:", err);
    return NextResponse.json(
      { error: "Não foi possível gerar o planejamento agora. Verifique sua chave ou tente novamente." },
      { status: 500 }
    );
  }
}
