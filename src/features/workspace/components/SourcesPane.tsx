"use client";

import { useState } from "react";
import {
  CheckSquare,
  ChevronDown,
  ChevronRight,
  FolderClock,
  PanelLeftClose,
  Square,
  Trash2,
} from "lucide-react";
import type {
  EnemPlanoRedacao,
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
  onOpenNotebook,
  onDeleteNotebook,
  onClose,
}: SourcesPaneProps) {
  const [expandedConcept, setExpandedConcept] = useState<string | null>(null);
  const [expandedKeyword, setExpandedKeyword] = useState<number | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-panel)]">
      <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">Fontes</h2>
          <span className="text-[11px] text-[var(--ink-muted)]">
            ({selectedKeywords.length + selectedConcepts.length})
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Recolher painel de fontes"
            title="Recolher fontes"
            className="rounded-lg p-1 text-[var(--ink-secondary)] transition hover:bg-[var(--surface-active)] hover:text-[var(--ink-primary)]"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="studio-scroll flex-1 space-y-6 overflow-y-auto px-3.5 py-4">
        <section>
          <h3 className="mb-2.5 px-1 text-[11px] font-medium text-[var(--ink-secondary)]">
            Palavras-chave
          </h3>
          <div className="space-y-1">
            {plano.palavrasChave.map((kw, idx) => {
              const hasTerm = kw.termo.trim().length > 0;
              const checked = hasTerm && selectedKeywords.includes(kw.termo);
              const open = expandedKeyword === idx;
              const displayTerm = hasTerm ? kw.termo : "Sem termo";
              return (
                <div
                  key={idx}
                  className={`rounded-xl transition ${
                    open ? "bg-[var(--surface-active)]" : "hover:bg-[var(--surface-elevated)]"
                  } ${checked ? "" : "opacity-45"}`}
                >
                  <div className="flex items-center gap-2.5 px-2.5 py-2">
                    <button
                      type="button"
                      disabled={!hasTerm}
                      onClick={() => onToggleKeyword(kw.termo)}
                      aria-label={`Alternar ${displayTerm}`}
                      className="shrink-0 text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-[var(--ink-muted)]"
                    >
                      {checked ? (
                        <CheckSquare className="h-3.5 w-3.5 text-[var(--ink-primary)]" />
                      ) : (
                        <Square className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedKeyword(open ? null : idx)}
                      className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                    >
                      <span className="truncate text-xs font-medium text-[var(--ink-primary)]">
                        {displayTerm}
                      </span>
                      <span
                        title={kw.categoria}
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${CATEGORY_DOT[kw.categoria]}`}
                      />
                    </button>
                  </div>
                  {open && kw.comoUsar.trim() && (
                    <div className="px-3 pb-3 pt-0.5">
                      <p className="text-[11px] leading-relaxed text-[var(--ink-secondary)]">{kw.comoUsar}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h3 className="mb-2.5 px-1 text-[11px] font-medium text-[var(--ink-secondary)]">Conceitos</h3>
          <div className="space-y-1">
            {plano.conceitos.map((concept) => {
              const checked = selectedConcepts.includes(concept.nome);
              const open = expandedConcept === concept.nome;
              return (
                <div
                  key={concept.nome}
                  className={`rounded-xl transition ${
                    open ? "bg-[var(--surface-active)]" : "hover:bg-[var(--surface-elevated)]"
                  } ${checked ? "" : "opacity-45"}`}
                >
                  <div className="flex items-start gap-2.5 px-2.5 py-2">
                    <button
                      type="button"
                      onClick={() => onToggleConcept(concept.nome)}
                      aria-label={`Alternar ${concept.nome}`}
                      className="mt-0.5 shrink-0 text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
                    >
                      {checked ? (
                        <CheckSquare className="h-3.5 w-3.5 text-[var(--ink-primary)]" />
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
                        <p className="text-xs font-medium text-[var(--ink-primary)]">{concept.nome}</p>
                        <p className="truncate text-[10px] text-[var(--ink-muted)]">{concept.area}</p>
                      </div>
                      {open ? (
                        <ChevronDown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                      ) : (
                        <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                      )}
                    </button>
                  </div>

                  {open && (
                    <div className="space-y-2 px-3 pb-3 pt-0.5">
                      <p className="text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                        {concept.definicao}
                      </p>
                      <p className="text-[11px] leading-relaxed text-[var(--ink-primary)]">
                        {concept.aplicacaoNoTema}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {notebooks.length > 1 && (
        <div className="border-t border-[var(--border-hairline)] px-3.5 py-2.5">
          <button
            type="button"
            onClick={() => setShowHistory((prev) => !prev)}
            className="flex w-full items-center justify-between text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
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
                        ? "bg-[var(--surface-active)] font-medium text-[var(--ink-primary)]"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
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
                        className="shrink-0 text-[var(--ink-muted)] hover:text-rose-500"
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
