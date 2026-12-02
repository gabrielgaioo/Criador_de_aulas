"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import type {
  EnemPlanoRedacao,
  Repertorio,
  RepertorioSecao,
} from "@/domain/enem/types";

export function RepertoriosHub({
  plano,
}: {
  plano: EnemPlanoRedacao;
}) {
  const [filterSecao, setFilterSecao] = useState<RepertorioSecao | "Todos">("Todos");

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
    Introdução: "text-sky-700 dark:text-sky-300",
    D1: "text-emerald-700 dark:text-emerald-300",
    D2: "text-amber-700 dark:text-amber-300",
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
                  ? "bg-[var(--ink-primary)] text-[var(--surface-canvas)]"
                  : "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((rep, idx) => {
          const key = `${rep.titulo}-${idx}`;
          return (
            <article
              key={key}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className={`font-semibold ${secaoText[rep.indicadoPara]}`}>
                      {rep.indicadoPara}
                    </span>
                    <span className="text-[var(--ink-muted)]">· {rep.tipo}</span>
                    {rep.precisaVerificacao && (
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                        <AlertTriangle className="h-3 w-3" />
                        Verificar
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="mt-2.5 text-sm font-semibold text-[var(--ink-primary)]">{rep.titulo}</h3>
                <p className="text-[11px] text-[var(--ink-muted)]">{rep.autorOuFonte}</p>
                <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">{rep.resumo}</p>
              </div>

              <div className="mt-3.5 border-t border-[var(--border-hairline)] pt-3">
                <p className="text-[11px] leading-relaxed text-[var(--ink-primary)]">{rep.comoConectar}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
