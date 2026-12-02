"use client";

import { FormEvent } from "react";
import { AlertCircle, ArrowRight, Loader2, Sparkles, Trash2 } from "lucide-react";
import type { SavedNotebook } from "@/domain/enem/types";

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
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-100 text-zinc-950">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-zinc-100">Aula prof isa</span>
        </div>
        <span className="text-xs text-zinc-500">Modelo ENEM</span>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 pb-20 pt-6">
        <div className="text-center">
          <h1 className="mx-auto max-w-xl text-3xl font-semibold tracking-tight text-zinc-100 sm:text-4xl">
            Qual tema de redação vamos estruturar?
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm text-zinc-400">
            Mapa mental, palavras-chave, conceitos, argumentos, repertórios e proposta C5 no modelo
            ENEM.
          </p>
        </div>

        <section className="mt-8">
          <form
            onSubmit={onSubmitTema}
            className="flex flex-col gap-2.5 rounded-2xl border border-[#232834] bg-[#13161C] p-2.5 sm:flex-row"
          >
            <input
              type="text"
              value={draftTema}
              onChange={(e) => onChangeDraftTema(e.target.value)}
              placeholder="Digite o tema da redação..."
              className="min-w-0 flex-1 rounded-xl bg-transparent px-3.5 py-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-zinc-100 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-white"
            >
              Montar
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {error && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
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
              className="rounded-xl border border-[#1E232E] bg-[#12151B] px-4 py-3.5 text-left text-xs leading-relaxed text-zinc-300 transition hover:border-zinc-700 hover:bg-[#171B24] hover:text-zinc-100"
            >
              {titulo}
            </button>
          ))}
        </section>

        {notebooks.length > 0 && (
          <section className="mt-10">
            <p className="mb-3 text-xs font-medium text-zinc-500">Recentes</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {notebooks.map((nb) => (
                <div
                  key={nb.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#1E232E] bg-[#12151B] px-4 py-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenNotebook(nb.id)}
                    className="min-w-0 flex-1 truncate text-left text-xs font-medium text-zinc-200 hover:text-white"
                  >
                    {nb.plano.tema}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNotebook(nb.id)}
                    aria-label={`Remover ${nb.plano.tema}`}
                    className="shrink-0 text-zinc-500 hover:text-rose-400"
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
      <div className="w-full max-w-md rounded-2xl border border-[#222733] bg-[#13161C] p-8 text-center">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-zinc-300" />
        <h2 className="mt-4 text-lg font-semibold text-zinc-100">{pendingTema}</h2>
        <p className="mt-2 text-xs text-zinc-400">Montando caderno ENEM...</p>
      </div>
    </div>
  );
}
