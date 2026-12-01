import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { parseExplorarRequest } from "@/lib/enem-validation";
import { buildGroundedReply } from "@/lib/notebook-assistant";
import type { EnemPlanoRedacao } from "@/types/enem";

async function askGeminiGrounded(
  pergunta: string,
  plano: EnemPlanoRedacao,
  apiKey: string
): Promise<{ content: string; citations: string[] } | null> {
  try {
    const ai = new GoogleGenAI({ apiKey });
    const context = JSON.stringify({
      tema: plano.tema,
      eixoTematico: plano.eixoTematico,
      recorteTematico: plano.recorteTematico,
      palavrasChave: plano.palavrasChave,
      conceitos: plano.conceitos,
      estruturaEnem: plano.estruturaEnem,
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Fontes do caderno (JSON):\n${context}\n\nPergunta do usuário:\n${pergunta}`,
      config: {
        systemInstruction:
          "Você é um assistente pedagógico estilo NotebookLM para Redação do ENEM. Responda em português do Brasil, de forma objetiva, clara e prática, apoiando-se exclusivamente nas fontes do caderno fornecidas e nos critérios oficiais do ENEM (Introdução, D1, D2 e Conclusão com 5 elementos na Competência 5). Não invente dados, leis ou citações. Não prometa nota. Retorne JSON válido no formato {\"content\": \"string\", \"citations\": [\"string\"]}.",
        responseMimeType: "application/json",
        temperature: 0.4,
      },
    });

    if (!response.text) return null;
    const parsed: unknown = JSON.parse(response.text);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "content" in parsed &&
      typeof parsed.content === "string" &&
      parsed.content.trim().length > 0
    ) {
      const citations =
        "citations" in parsed && Array.isArray(parsed.citations)
          ? parsed.citations.filter((c): c is string => typeof c === "string").slice(0, 4)
          : ["Caderno ENEM"];
      return { content: parsed.content.trim(), citations };
    }
    return null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisição deve ser um JSON válido." },
      { status: 400 }
    );
  }

  const parsed = parseExplorarRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { pergunta, plano } = parsed.value;
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (apiKey) {
    const aiReply = await askGeminiGrounded(pergunta, plano, apiKey);
    if (aiReply) {
      return NextResponse.json(aiReply);
    }
  }

  return NextResponse.json(buildGroundedReply(plano, pergunta));
}
