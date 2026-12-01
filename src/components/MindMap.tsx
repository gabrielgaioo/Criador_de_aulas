"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Network } from "lucide-react";
import { MindMapNode } from "@/types/enem";

const COLOR_STYLES: Record<
  NonNullable<MindMapNode["cor"]>,
  { border: string; bg: string; badge: string; text: string; line: string }
> = {
  indigo: {
    border: "border-indigo-500/40",
    bg: "bg-indigo-950/60",
    badge: "bg-indigo-500 text-white",
    text: "text-indigo-200",
    line: "border-indigo-500/40",
  },
  sky: {
    border: "border-sky-500/40",
    bg: "bg-sky-950/40",
    badge: "bg-sky-500 text-white",
    text: "text-sky-200",
    line: "border-sky-500/40",
  },
  emerald: {
    border: "border-emerald-500/40",
    bg: "bg-emerald-950/40",
    badge: "bg-emerald-500 text-white",
    text: "text-emerald-200",
    line: "border-emerald-500/40",
  },
  amber: {
    border: "border-amber-500/40",
    bg: "bg-amber-950/40",
    badge: "bg-amber-500 text-slate-950",
    text: "text-amber-200",
    line: "border-amber-500/40",
  },
  rose: {
    border: "border-rose-500/40",
    bg: "bg-rose-950/40",
    badge: "bg-rose-500 text-white",
    text: "text-rose-200",
    line: "border-rose-500/40",
  },
  violet: {
    border: "border-violet-500/40",
    bg: "bg-violet-950/40",
    badge: "bg-violet-500 text-white",
    text: "text-violet-200",
    line: "border-violet-500/40",
  },
};

export function MindMap({ root }: { root: MindMapNode }) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const branches = root.children ?? [];

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
            <Network className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Mapa Mental da Redação</h2>
            <p className="text-xs text-slate-400">
              Clique nos ramos para expandir ou recolher as conexões do modelo ENEM
            </p>
          </div>
        </div>
      </div>

      {/* Nó central */}
      <div className="flex flex-col items-center">
        <div className="w-full max-w-xl rounded-2xl border-2 border-indigo-500/60 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 p-5 text-center shadow-lg shadow-indigo-950/50">
          <span className="inline-block rounded-full bg-indigo-500/20 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
            {root.sublabel || "Tema Central"}
          </span>
          <h3 className="mt-2 text-lg font-bold text-white">{root.label}</h3>
        </div>

        {/* Conector vertical */}
        <div className="h-6 w-0.5 bg-slate-700" />

        {/* Grade de 4 ramos principais (Introdução, D1, D2, Conclusão) */}
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {branches.map((branch) => {
            const style = COLOR_STYLES[branch.cor ?? "indigo"];
            const isCollapsed = Boolean(collapsed[branch.id]);
            const children = branch.children ?? [];

            return (
              <div
                key={branch.id}
                className={`flex flex-col rounded-2xl border ${style.border} ${style.bg} p-4 transition-all`}
              >
                <button
                  type="button"
                  onClick={() => toggle(branch.id)}
                  className="flex w-full items-start justify-between gap-2 text-left"
                >
                  <div>
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${style.badge}`}
                    >
                      {branch.label}
                    </span>
                    {branch.sublabel && (
                      <p className={`mt-1.5 text-xs font-medium ${style.text}`}>
                        {branch.sublabel}
                      </p>
                    )}
                  </div>
                  {children.length > 0 && (
                    <span className="mt-0.5 text-slate-400">
                      {isCollapsed ? (
                        <ChevronRight className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  )}
                </button>

                {!isCollapsed && children.length > 0 && (
                  <div className={`mt-3 space-y-2.5 border-l-2 ${style.line} pl-3`}>
                    {children.map((child) => (
                      <div
                        key={child.id}
                        className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-2.5"
                      >
                        <p className="text-xs font-semibold text-slate-100">{child.label}</p>
                        {child.sublabel && (
                          <p className="mt-0.5 text-[11px] text-slate-400">{child.sublabel}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
