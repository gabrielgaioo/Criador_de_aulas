"use client";

import { useState } from "react";
import { Check, Compass, Copy, Image as ImageIcon, Sparkles, Tags } from "lucide-react";
import { Conceito, ImagemSugestao, PalavraChave } from "@/types/enem";

export function PalavrasEConceitosSection({
  palavrasChave,
  conceitos,
}: {
  palavrasChave: PalavraChave[];
  conceitos: Conceito[];
}) {
  const badgeColor: Record<PalavraChave["categoria"], string> = {
    "Eixo Temático": "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
    Causa: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    Consequência: "bg-rose-500/20 text-rose-300 border-rose-500/30",
    Ação: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  };

  return (
    <div className="space-y-6">
      {/* Palavras-chave */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
            <Tags className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Palavras-chave Estratégicas</h2>
            <p className="text-xs text-slate-400">
              Termos de alta precisão vocabular para evitar repetições e demonstrar domínio do tema
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {palavrasChave.map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-white">{item.termo}</span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeColor[item.categoria]}`}
                >
                  {item.categoria}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{item.comoUsar}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Conceitos */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Conceitos-chave das Ciências Humanas</h2>
            <p className="text-xs text-slate-400">
              Base teórica para aprofundar a argumentação no D1 e no D2
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {conceitos.map((c, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-white">{c.nome}</h3>
                <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                  {c.area}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{c.definicao}</p>
              <div className="mt-3 rounded-lg border border-sky-500/20 bg-sky-950/20 p-2.5">
                <p className="text-[10px] font-bold uppercase text-sky-300">Aplicação no tema</p>
                <p className="mt-1 text-xs text-slate-200">{c.aplicacaoNoTema}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ImagensSection({ imagens }: { imagens: ImagemSugestao[] }) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const copyPrompt = async (prompt: string, idx: number) => {
    await navigator.clipboard.writeText(prompt);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
      <div className="mb-5 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300">
          <ImageIcon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">Imagens &amp; Referências Visuais</h2>
          <p className="text-xs text-slate-400">
            Apoio visual para memorizar o recorte temático, os repertórios e a proposta de intervenção
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {imagens.map((img, idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.imageUrl}
                alt={img.titulo}
                className="h-full w-full object-cover"
              />
              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-950/85 px-2.5 py-1 text-[10px] font-semibold text-slate-200 backdrop-blur">
                <Sparkles className="h-3 w-3 text-indigo-400" />
                {img.isAiGenerated ? "Imagem IA" : "Card Visual"}
              </span>
            </div>

            <div className="p-4">
              <h3 className="font-bold text-white">{img.titulo}</h3>
              <p className="mt-1 text-xs text-slate-400">{img.legenda}</p>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-200">
                {img.relacaoComTema}
              </p>

              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
                <p className="truncate text-[11px] text-slate-400" title={img.promptVisual}>
                  Prompt: {img.promptVisual}
                </p>
                <button
                  type="button"
                  onClick={() => copyPrompt(img.promptVisual, idx)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700"
                >
                  {copiedIdx === idx ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copiedIdx === idx ? "Copiado" : "Prompt"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
