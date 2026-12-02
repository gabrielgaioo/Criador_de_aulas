"use client";

import { useState } from "react";
import { AlertTriangle, Check, Pin } from "lucide-react";
import type {
  EnemPlanoRedacao,
  NoteTag,
  Repertorio,
  RepertorioSecao,
} from "@/domain/enem/types";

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
