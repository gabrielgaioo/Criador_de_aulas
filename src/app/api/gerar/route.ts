import { NextRequest, NextResponse } from "next/server";
import { buildDemoPlano } from "@/lib/demo-data";
import { parseGerarRequest } from "@/lib/enem-validation";
import { generateEnemPlanoWithGemini } from "@/lib/gemini-provider";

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

  if (!apiKey) {
    return NextResponse.json(buildDemoPlano(tema));
  }

  try {
    const outcome = await generateEnemPlanoWithGemini(tema, apiKey);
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
