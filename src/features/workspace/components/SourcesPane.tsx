"use client";

import { useState } from "react";
import {
  CheckSquare,
  ChevronDown,
  ChevronRight,
  FolderClock,
  PanelLeftClose,
  Pin,
  Square,
  Trash2,
} from "lucide-react";
import type {
  EnemPlanoRedacao,
  NoteTag,
  PalavraChaveCategoria,
  SavedNotebook,
} from "@/domain/enem/types";

interface SourcesPaneProps {
  plano: EnemPlanoRedacao;
  activeNotebookId: string;
  notebooks: SavedNotebook[];
  selectedKeywords: string[];
  selectedConcepts: string[];
  onToggleKeyword: (termo: string) => void;
  onToggleConcept: (nome: string) => void;
  onPinNote?: (titulo: string, conteudo: string, tag: NoteTag) => void;
  onOpenNotebook: (id: string) => void;
  onDeleteNotebook: (id: string) => void;
  onClose?: () => void;
}

const CATEGORY_DOT: Record<PalavraChaveCategoria, string> = {
  "Eixo Temático": "bg-indigo-400",
  Causa: "bg-amber-400",
  Consequência: "bg-rose-400",
  Ação: "bg-emerald-400",
};

export function SourcesPane({
  plano,
  activeNotebookId,
  notebooks,
  selectedKeywords,
  selectedConcepts,
  onToggleKeyword,
  onToggleConcept,
  onPinNote,
  onOpenNotebook,
  onDeleteNotebook,
  onClose,
}: SourcesPaneProps) {
  const [expandedConcept, setExpandedConcept] = useState<string | null>(null);
  const [expandedKeyword, setExpandedKeyword] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-[#1E232E] bg-[#12151B]">
      <div className="flex items-center justify-between border-b border-[#1E232E] px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Fontes</h2>
          <span className="text-[11px] text-zinc-500">
            ({selectedKeywords.length + selectedConcepts.length})
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Recolher painel de fontes"
            title="Recolher fontes"
            className="rounded-lg p-1 text-zinc-400 transition hover:bg-[#1B202B] hover:text-zinc-100"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="studio-scroll flex-1 space-y-6 overflow-y-auto px-3.5 py-4">
        <section>
          <h3 className="mb-2.5 px-1 text-[11px] font-medium text-zinc-400">
            Palavras-chave
          </h3>
          <div className="space-y-1">
            {plano.palavrasChave.map((kw) => {
              const checked = selectedKeywords.includes(kw.termo);
              const open = expandedKeyword === kw.termo;
              return (
                <div
                  key={kw.termo}
                  className={`rounded-xl transition ${
                    open ? "bg-[#191D26]" : "hover:bg-[#171B23]"
                  } ${checked ? "" : "opacity-45"}`}
                >
                  <div className="flex items-center gap-2.5 px-2.5 py-2">
                    <button
                      type="button"
                      onClick={() => onToggleKeyword(kw.termo)}
                      aria-label={`Alternar ${kw.termo}`}
                      className="shrink-0 text-zinc-500 transition hover:text-zinc-200"
                    >
                      {checked ? (
                        <CheckSquare className="h-3.5 w-3.5 text-zinc-300" />
                      ) : (
                        <Square className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedKeyword(open ? null : kw.termo)}
                      className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                    >
                      <span className="truncate text-xs font-medium text-zinc-200">
                        {kw.termo}
                      </span>
                      <span
                        title={kw.categoria}
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${CATEGORY_DOT[kw.categoria]}`}
                      />
                    </button>
                  </div>
                  {open && (
                    <div className="px-3 pb-3 pt-0.5">
                      <p className="text-[11px] leading-relaxed text-zinc-400">{kw.comoUsar}</p>
                      {onPinNote && (
                        <button
                          type="button"
                          onClick={() =>
                            onPinNote(kw.termo, `${kw.comoUsar}`, "Palavra-chave")
                          }
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-zinc-300 hover:text-white"
                        >
                          <Pin className="h-3 w-3" />
                          Fixar nota
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h3 className="mb-2.5 px-1 text-[11px] font-medium text-zinc-400">Conceitos</h3>
          <div className="space-y-1">
            {plano.conceitos.map((concept) => {
              const checked = selectedConcepts.includes(concept.nome);
              const open = expandedConcept === concept.nome;
              return (
                <div
                  key={concept.nome}
                  className={`rounded-xl transition ${
                    open ? "bg-[#191D26]" : "hover:bg-[#171B23]"
                  } ${checked ? "" : "opacity-45"}`}
                >
                  <div className="flex items-start gap-2.5 px-2.5 py-2">
                    <button
                      type="button"
                      onClick={() => onToggleConcept(concept.nome)}
                      aria-label={`Alternar ${concept.nome}`}
                      className="mt-0.5 shrink-0 text-zinc-500 transition hover:text-zinc-200"
                    >
                      {checked ? (
                        <CheckSquare className="h-3.5 w-3.5 text-zinc-300" />
                      ) : (
                        <Square className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedConcept(open ? null : concept.nome)}
                      className="flex min-w-0 flex-1 items-start justify-between gap-2 text-left"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-zinc-200">{concept.nome}</p>
                        <p className="truncate text-[10px] text-zinc-500">{concept.area}</p>
                      </div>
                      {open ? (
                        <ChevronDown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
                      ) : (
                        <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
                      )}
                    </button>
                  </div>

                  {open && (
                    <div className="space-y-2 px-3 pb-3 pt-0.5">
                      <p className="text-[11px] leading-relaxed text-zinc-400">
                        {concept.definicao}
                      </p>
                      <p className="text-[11px] leading-relaxed text-zinc-300">
                        {concept.aplicacaoNoTema}
                      </p>
                      {onPinNote && (
                        <button
                          type="button"
                          onClick={() =>
                            onPinNote(
                              concept.nome,
                              `${concept.definicao}\nAplicação: ${concept.aplicacaoNoTema}`,
                              "Conceito"
                            )
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-300 hover:text-white"
                        >
                          <Pin className="h-3 w-3" />
                          Fixar nota
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {notebooks.length > 1 && (
        <div className="border-t border-[#1E232E] px-3.5 py-2.5">
          <button
            type="button"
            onClick={() => setShowHistory((prev) => !prev)}
            className="flex w-full items-center justify-between text-xs text-zinc-400 hover:text-zinc-200"
          >
            <span className="flex items-center gap-1.5">
              <FolderClock className="h-3.5 w-3.5" />
              Recentes ({notebooks.length})
            </span>
            {showHistory ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </button>

          {showHistory && (
            <div className="mt-2 max-h-36 space-y-1 overflow-y-auto">
              {notebooks.map((nb) => {
                const isCurrent = nb.id === activeNotebookId;
                return (
                  <div
                    key={nb.id}
                    className={`flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 text-[11px] ${
                      isCurrent
                        ? "bg-[#1C212C] font-medium text-zinc-100"
                        : "text-zinc-400 hover:bg-[#171B23] hover:text-zinc-200"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenNotebook(nb.id)}
                      className="min-w-0 flex-1 truncate text-left"
                    >
                      {nb.plano.tema}
                    </button>
                    {!isCurrent && (
                      <button
                        type="button"
                        onClick={() => onDeleteNotebook(nb.id)}
                        aria-label={`Remover ${nb.plano.tema}`}
                        className="shrink-0 text-zinc-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
