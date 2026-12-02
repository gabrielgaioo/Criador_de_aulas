import { NextRequest, NextResponse } from "next/server";
import { exploreNotebookUseCase } from "@/application/explore-notebook";
import { parseExplorarRequest } from "@/domain/enem/validation";
import { createGeminiChatProvider } from "@/infrastructure/ai/gemini-chat-provider";

const MAX_EXPLORAR_PAYLOAD_BYTES = 102_400; // 100 KB

export async function POST(req: NextRequest) {
  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisição deve ser um JSON válido." },
      { status: 400 }
    );
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_EXPLORAR_PAYLOAD_BYTES) {
    return NextResponse.json(
      { error: "Payload da requisição excede o limite de 100 KB." },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawText);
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

  const { pergunta, plano, selectedSources } = parsed.value;
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  try {
    const reply = await exploreNotebookUseCase(
      pergunta,
      plano,
      {
        aiChat: apiKey ? createGeminiChatProvider(apiKey) : undefined,
      },
      selectedSources
    );

    return NextResponse.json(reply);
  } catch (err) {
    console.error("[api/explorar] falha inesperada:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Não foi possível processar sua pergunta agora. Tente novamente." },
      { status: 500 }
    );
  }
}
