import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { POST as explorePost } from "@/app/api/explorar/route";
import { POST as gerarPost } from "@/app/api/gerar/route";
import { buildDemoPlano } from "@/infrastructure/demo/demo-data";

async function withNoGeminiApiKey<T>(fn: () => Promise<T>): Promise<T> {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    return await fn();
  } finally {
    if (originalKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalKey;
    }
  }
}

test("POST /api/gerar retorna 400 para JSON inválido e tema curto, e 200 com modoDemo=true sem chave", async () => {
  await withNoGeminiApiKey(async () => {
    const invalidJsonReq = new NextRequest("http://localhost/api/gerar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{json-invalido",
    });
    const invalidJsonRes = await gerarPost(invalidJsonReq);
    assert.equal(invalidJsonRes.status, 400);

    const shortTemaReq = new NextRequest("http://localhost/api/gerar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tema: "abc" }),
    });
    const shortTemaRes = await gerarPost(shortTemaReq);
    assert.equal(shortTemaRes.status, 400);

    const okReq = new NextRequest("http://localhost/api/gerar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tema: "Saúde mental entre jovens no Brasil" }),
    });
    const okRes = await gerarPost(okReq);
    assert.equal(okRes.status, 200);
    const body = (await okRes.json()) as { modoDemo?: boolean; tema?: string };
    assert.equal(body.modoDemo, true);
    assert.equal(body.tema, "Saúde mental entre jovens no Brasil");
  });
});

test("POST /api/explorar retorna 400 para JSON inválido, 413 para payload > 100 KB e 200 filtrando selectedSources", async () => {
  await withNoGeminiApiKey(async () => {
    const invalidJsonReq = new NextRequest("http://localhost/api/explorar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{invalido",
    });
    const invalidJsonRes = await explorePost(invalidJsonReq);
    assert.equal(invalidJsonRes.status, 400);

    const oversizedPayload = "x".repeat(102_401);
    const oversizedReq = new NextRequest("http://localhost/api/explorar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: oversizedPayload,
    });
    const oversizedRes = await explorePost(oversizedReq);
    assert.equal(oversizedRes.status, 413);

    const plano = buildDemoPlano("Saúde mental entre jovens no Brasil");
    const okReq = new NextRequest("http://localhost/api/explorar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pergunta: "Quais palavras-chave e conceitos devo usar?",
        plano,
        selectedSources: {
          keywords: ["Hiperconectividade"],
          concepts: ["Sociedade do Cansaço"],
        },
      }),
    });
    const okRes = await explorePost(okReq);
    assert.equal(okRes.status, 200);

    const reply = (await okRes.json()) as { content: string; citations: string[] };
    assert.match(reply.content, /Hiperconectividade/);
    assert.match(reply.content, /Sociedade do Cansaço/);
    assert.equal(reply.content.includes("Estigma psicossocial"), false);
    assert.equal(reply.content.includes("Estigma Social"), false);
    assert.equal(reply.citations.length > 0, true);
  });
});
