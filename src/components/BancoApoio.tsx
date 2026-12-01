"use client";

import Image from "next/image";
import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Maximize2,
  Pin,
  X,
} from "lucide-react";
import type {
  EnemPlanoRedacao,
  ImagemSugestao,
  NoteTag,
  Repertorio,
  RepertorioSecao,
} from "@/types/enem";

export function RepertoriosHub({
  plano,
  onPinNote,
}: {
  plano: EnemPlanoRedacao;
  onPinNote?: (titulo: string, conteudo: string, tag: NoteTag) => void;
}) {
  const [filterSecao, setFilterSecao] = useState<RepertorioSecao | "Todos">("Todos");
  const [pinnedKey, setPinnedKey] = useState<string | null>(null);

  const allRepertorios: Repertorio[] = [
    plano.estruturaEnem.introducao.repertorioAbertura,
    ...plano.estruturaEnem.d1.repertorios,
    ...plano.estruturaEnem.d2.repertorios,
  ];

  const visible =
    filterSecao === "Todos"
      ? allRepertorios
      : allRepertorios.filter((r) => r.indicadoPara === filterSecao);

  const secaoText: Record<RepertorioSecao, string> = {
    Introdução: "text-sky-300",
    D1: "text-emerald-300",
    D2: "text-amber-300",
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(["Todos", "Introdução", "D1", "D2"] as const).map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setFilterSecao(sec)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                filterSecao === sec
                  ? "bg-zinc-100 text-zinc-950"
                  : "border border-[#232834] bg-[#151922] text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3.5 md:grid-cols-2">
        {visible.map((rep, idx) => {
          const key = `${rep.titulo}-${idx}`;
          const isPinned = pinnedKey === key;
          return (
            <article
              key={key}
              className="flex flex-col justify-between rounded-2xl border border-[#222733] bg-[#151922] p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className={`font-semibold ${secaoText[rep.indicadoPara]}`}>
                      {rep.indicadoPara}
                    </span>
                    <span className="text-zinc-500">· {rep.tipo}</span>
                    {rep.precisaVerificacao && (
                      <span className="inline-flex items-center gap-1 text-amber-300">
                        <AlertTriangle className="h-3 w-3" />
                        Verificar
                      </span>
                    )}
                  </div>

                  {onPinNote && (
                    <button
                      type="button"
                      onClick={() => {
                        onPinNote(
                          `${rep.titulo} (${rep.indicadoPara})`,
                          `Fonte: ${rep.autorOuFonte}\n${rep.resumo}\nComo conectar: ${rep.comoConectar}`,
                          "Repertório"
                        );
                        setPinnedKey(key);
                        setTimeout(() => setPinnedKey(null), 1400);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-100"
                    >
                      {isPinned ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Pin className="h-3 w-3" />
                      )}
                      {isPinned ? "Fixado" : "Fixar"}
                    </button>
                  )}
                </div>

                <h3 className="mt-2.5 text-sm font-semibold text-zinc-100">{rep.titulo}</h3>
                <p className="text-[11px] text-zinc-500">{rep.autorOuFonte}</p>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{rep.resumo}</p>
              </div>

              <div className="mt-3.5 border-t border-[#222733] pt-3">
                <p className="text-[11px] leading-relaxed text-zinc-300">{rep.comoConectar}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function ImagensSection({ imagens }: { imagens: ImagemSugestao[] }) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [previewImg, setPreviewImg] = useState<ImagemSugestao | null>(null);

  const copyPrompt = async (prompt: string, idx: number) => {
    await navigator.clipboard.writeText(prompt);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  return (
    <>
      <section className="grid gap-4 md:grid-cols-2">
        {imagens.map((img, idx) => (
          <article
            key={idx}
            className="overflow-hidden rounded-2xl border border-[#222733] bg-[#151922]"
          >
            <div className="group relative aspect-video w-full overflow-hidden bg-[#0F1218]">
              <Image
                src={img.imageUrl}
                alt={img.titulo}
                width={800}
                height={450}
                unoptimized
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              />
              <button
                type="button"
                onClick={() => setPreviewImg(img)}
                aria-label={`Ampliar ${img.titulo}`}
                className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-zinc-200 backdrop-blur transition hover:bg-black/80 hover:text-white"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="p-4">
              <h3 className="text-sm font-semibold text-zinc-100">{img.titulo}</h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                {img.relacaoComTema}
              </p>

              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#232834] bg-[#101319] px-3 py-1.5">
                <p className="truncate text-[11px] text-zinc-500" title={img.promptVisual}>
                  {img.promptVisual}
                </p>
                <button
                  type="button"
                  onClick={() => copyPrompt(img.promptVisual, idx)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-300 hover:bg-[#1B202B] hover:text-white"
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
          </article>
        ))}
      </section>

      {previewImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setPreviewImg(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[#262C3A] bg-[#151922] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#222733] px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">{previewImg.titulo}</h3>
                <p className="text-xs text-zinc-400">{previewImg.legenda}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImg(null)}
                aria-label="Fechar"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-[#1F2430] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-[#0F1218] p-4">
              <Image
                src={previewImg.imageUrl}
                alt={previewImg.titulo}
                width={800}
                height={450}
                unoptimized
                className="h-auto w-full rounded-xl object-contain"
              />
            </div>
            <div className="px-5 py-3.5 text-xs leading-relaxed text-zinc-300">
              {previewImg.relacaoComTema}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
