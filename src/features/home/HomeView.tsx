"use client";

import { FormEvent } from "react";
import { AlertCircle, ArrowRight, Loader2, Sparkles, Trash2 } from "lucide-react";
import type { SavedNotebook } from "@/domain/enem/types";
import { ApiTestButton } from "@/features/workspace/components/ApiTestButton";
import { ThemeToggle } from "@/features/workspace/components/ThemeToggle";

const TEMAS_EXEMPLO = [
  "Desafios para a valorização da saúde mental entre os jovens no Brasil",
  "Os impactos da inteligência artificial na educação brasileira",
  "A invisibilidade do trabalho de cuidado realizado pela mulher no Brasil",
  "Caminhos para combater a desinformação e os discursos de ódio nas redes sociais",
] as const;

interface HomeIdleViewProps {
  draftTema: string;
  error: string | null;
  notebooks: SavedNotebook[];
  onChangeDraftTema: (value: string) => void;
  onSubmitTema: (e: FormEvent) => void;
  onGenerateTema: (tema: string) => void;
  onOpenNotebook: (notebookId: string) => void;
  onDeleteNotebook: (notebookId: string) => void;
}

export function HomeIdleView({
  draftTema,
  error,
  notebooks,
  onChangeDraftTema,
  onSubmitTema,
  onGenerateTema,
  onOpenNotebook,
  onDeleteNotebook,
}: HomeIdleViewProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ink-primary)] text-[var(--surface-canvas)]">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-[var(--ink-primary)]">EasyClasses</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[var(--ink-secondary)]">Modelo ENEM</span>
          <ApiTestButton />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 pb-20 pt-6">
        <div className="text-center">
          <h1 className="mx-auto max-w-xl text-3xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
            Qual tema de redação vamos estruturar?
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[var(--ink-secondary)]">
            Mapa mental, palavras-chave, conceitos, argumentos, repertórios e proposta C5 no modelo
            ENEM.
          </p>
        </div>

        <section className="mt-8">
          <form
            onSubmit={onSubmitTema}
            className="flex flex-col gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5 shadow-sm sm:flex-row"
          >
            <input
              type="text"
              value={draftTema}
              onChange={(e) => onChangeDraftTema(e.target.value)}
              placeholder="Digite o tema da redação..."
              aria-label="Tema da redação"
              className="min-w-0 flex-1 rounded-xl bg-transparent px-3.5 py-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--ink-primary)] px-5 py-3 text-sm font-semibold text-[var(--surface-canvas)] transition hover:opacity-90"
            >
              Montar
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {error && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:bg-rose-950/30 dark:text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              {error}
            </div>
          )}
        </section>

        <section className="mt-8 grid gap-2.5 sm:grid-cols-2">
          {TEMAS_EXEMPLO.map((titulo) => (
            <button
              key={titulo}
              type="button"
              onClick={() => onGenerateTema(titulo)}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] px-4 py-3.5 text-left text-xs leading-relaxed text-[var(--ink-secondary)] transition hover:border-[var(--border-subtle)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
            >
              {titulo}
            </button>
          ))}
        </section>

        {notebooks.length > 0 && (
          <section className="mt-10">
            <p className="mb-3 text-xs font-medium text-[var(--ink-secondary)]">Recentes</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {notebooks.map((nb) => (
                <div
                  key={nb.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] px-4 py-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenNotebook(nb.id)}
                    className="min-w-0 flex-1 truncate text-left text-xs font-medium text-[var(--ink-primary)] hover:underline"
                  >
                    {nb.plano.tema}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNotebook(nb.id)}
                    aria-label={`Remover ${nb.plano.tema}`}
                    className="shrink-0 text-[var(--ink-muted)] hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export function HomeLoadingView({ pendingTema }: { pendingTema: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] p-8 text-center shadow-sm">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-[var(--ink-secondary)]" />
        <h2 className="mt-4 text-lg font-semibold text-[var(--ink-primary)]">{pendingTema}</h2>
        <p className="mt-2 text-xs text-[var(--ink-secondary)]">Montando caderno ENEM...</p>
      </div>
    </div>
  );
}
