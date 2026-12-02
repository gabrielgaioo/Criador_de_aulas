import { NextRequest, NextResponse } from "next/server";
import { generateLessonUseCase } from "@/application/generate-lesson";
import { parseGerarRequest } from "@/domain/enem/validation";
import { createGeminiLessonProvider } from "@/infrastructure/ai/gemini-lesson-provider";
import { demoLessonProvider } from "@/infrastructure/demo/demo-lesson-provider";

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

  const parsedRequest = parseGerarRequest(body);
  if (!parsedRequest.ok) {
    return NextResponse.json({ error: parsedRequest.error }, { status: 400 });
  }

  const { tema } = parsedRequest.value;
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  try {
    const outcome = await generateLessonUseCase(tema, {
      aiGenerator: apiKey ? createGeminiLessonProvider(apiKey) : undefined,
      demoGenerator: demoLessonProvider,
    });

    if (!outcome.ok) {
      return NextResponse.json({ error: outcome.error }, { status: outcome.status });
    }
    return NextResponse.json(outcome.plano);
  } catch (err) {
    console.error("[api/gerar] falha inesperada:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      {
        error:
          "Não foi possível gerar o planejamento agora. Verifique sua chave ou tente novamente.",
      },
      { status: 500 }
    );
  }
}
