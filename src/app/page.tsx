"use client";

import { FormEvent, useEffect, useReducer, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  Layers,
  Loader2,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { CanvasView, EnemSectionId } from "@/types/enem";
import { parseClientPlanoPayload } from "@/lib/enem-validation";
import { buildGroundedReply, createTurnId } from "@/lib/notebook-assistant";
import { loadSavedNotebooks, persistSavedNotebooks } from "@/lib/notebook-storage";
import { initialWorkspaceState, workspaceReducer } from "@/lib/workspace-reducer";
import { RepertoriosHub } from "@/components/BancoApoio";
import { EnemStructureView } from "@/components/EnemStructureView";
import { MindMap } from "@/components/MindMap";
import { NotebookChatBar } from "@/components/NotebookChatBar";
import { SourcesPane } from "@/components/SourcesPane";

const TEMAS_EXEMPLO = [
  "Desafios para a valorização da saúde mental entre os jovens no Brasil",
  "Os impactos da inteligência artificial na educação brasileira",
  "A invisibilidade do trabalho de cuidado realizado pela mulher no Brasil",
  "Caminhos para combater a desinformação e os discursos de ódio nas redes sociais",
] as const;

const CANVAS_TABS: Array<{ id: Exclude<CanvasView, "imagens">; label: string; icon: typeof Layers }> = [
  { id: "estrutura", label: "Modelo ENEM", icon: Layers },
  { id: "mapa", label: "Mapa Mental", icon: Network },
  { id: "repertorios", label: "Repertórios", icon: BookOpen },
];

export default function Home() {
  const [state, dispatch] = useReducer(workspaceReducer, initialWorkspaceState);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const hydratedRef = useRef(false);

  useEffect(() => {
    const saved = loadSavedNotebooks();
    hydratedRef.current = true;
    if (saved.length > 0) {
      dispatch({ type: "HYDRATE_NOTEBOOKS", notebooks: saved });
    }
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    persistSavedNotebooks(state.notebooks);
  }, [state.notebooks]);

  const gerarPlano = async (temaParaGerar: string) => {
    const clean = temaParaGerar.trim();
    if (clean.length < 4) {
      dispatch({
        type: "GENERATION_FAILURE",
        error: "Digite um tema com pelo menos 4 caracteres.",
      });
      return;
    }

    dispatch({ type: "START_GENERATION", tema: clean });

    try {
      const res = await fetch("/api/gerar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tema: clean }),
      });
      const data: unknown = await res.json();
      if (!res.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : "Erro ao gerar o caderno ENEM.";
        throw new Error(message);
      }

      const parsed = parseClientPlanoPayload(data);
      if (!parsed.ok) {
        throw new Error("Resposta inesperada do servidor. Tente novamente.");
      }

      dispatch({ type: "GENERATION_SUCCESS", plano: parsed.value });
      setSourcesOpen(false);
    } catch (err) {
      dispatch({
        type: "GENERATION_FAILURE",
        error: err instanceof Error ? err.message : "Erro inesperado ao montar o caderno.",
      });
    }
  };

  const handleSubmitTema = (e: FormEvent) => {
    e.preventDefault();
    gerarPlano(state.draftTema);
  };

  const handleAskNotebook = async (question: string) => {
    if (state.kind !== "ready") return;

    dispatch({
      type: "APPEND_CHAT_USER",
      turn: { id: createTurnId(), role: "user", content: question },
    });

    try {
      const res = await fetch("/api/explorar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pergunta: question, plano: state.plano }),
      });
      const data: unknown = await res.json();
      if (
        res.ok &&
        typeof data === "object" &&
        data !== null &&
        "content" in data &&
        typeof data.content === "string"
      ) {
        const citations =
          "citations" in data && Array.isArray(data.citations)
            ? data.citations.filter((c): c is string => typeof c === "string")
            : undefined;
        dispatch({
          type: "APPEND_CHAT_ASSISTANT",
          turn: {
            id: createTurnId(),
            role: "assistant",
            content: data.content,
            citations,
          },
        });
        return;
      }

      const fallback = buildGroundedReply(state.plano, question);
      dispatch({
        type: "APPEND_CHAT_ASSISTANT",
        turn: {
          id: createTurnId(),
          role: "assistant",
          content: fallback.content,
          citations: fallback.citations,
        },
      });
    } catch {
      const fallback = buildGroundedReply(state.plano, question);
      dispatch({
        type: "APPEND_CHAT_ASSISTANT",
        turn: {
          id: createTurnId(),
          role: "assistant",
          content: fallback.content,
          citations: fallback.citations,
        },
      });
    }
  };

  const handleFocusSection = (section: EnemSectionId) => {
    dispatch({ type: "FOCUS_SECTION", section });
    setTimeout(() => {
      document.getElementById(`sec-${section}`)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
  };

  if (state.kind === "idle") {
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
              Mapa mental, palavras-chave, conceitos, argumentos, repertórios e proposta C5 no
              modelo ENEM.
            </p>
          </div>

          <section className="mt-8">
            <form
              onSubmit={handleSubmitTema}
              className="flex flex-col gap-2.5 rounded-2xl border border-[#232834] bg-[#13161C] p-2.5 sm:flex-row"
            >
              <input
                type="text"
                value={state.draftTema}
                onChange={(e) => dispatch({ type: "SET_DRAFT_TEMA", value: e.target.value })}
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

            {state.error && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                {state.error}
              </div>
            )}
          </section>

          <section className="mt-8 grid gap-2.5 sm:grid-cols-2">
            {TEMAS_EXEMPLO.map((titulo) => (
              <button
                key={titulo}
                type="button"
                onClick={() => gerarPlano(titulo)}
                className="rounded-xl border border-[#1E232E] bg-[#12151B] px-4 py-3.5 text-left text-xs leading-relaxed text-zinc-300 transition hover:border-zinc-700 hover:bg-[#171B24] hover:text-zinc-100"
              >
                {titulo}
              </button>
            ))}
          </section>

          {state.notebooks.length > 0 && (
            <section className="mt-10">
              <p className="mb-3 text-xs font-medium text-zinc-500">Recentes</p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {state.notebooks.map((nb) => (
                  <div
                    key={nb.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#1E232E] bg-[#12151B] px-4 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSourcesOpen(false);
                        dispatch({ type: "OPEN_NOTEBOOK", notebookId: nb.id });
                      }}
                      className="min-w-0 flex-1 truncate text-left text-xs font-medium text-zinc-200 hover:text-white"
                    >
                      {nb.plano.tema}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({ type: "DELETE_NOTEBOOK", notebookId: nb.id })
                      }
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

  if (state.kind === "loading") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6">
        <div className="w-full max-w-md rounded-2xl border border-[#222733] bg-[#13161C] p-8 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-zinc-300" />
          <h2 className="mt-4 text-lg font-semibold text-zinc-100">
            {state.pendingTema}
          </h2>
          <p className="mt-2 text-xs text-zinc-400">Montando caderno ENEM...</p>
        </div>
      </div>
    );
  }

  const activeSourcesCount = state.selectedKeywords.length + state.selectedConcepts.length;
  const activeCanvasView = state.canvasView === "imagens" ? "estrutura" : state.canvasView;

  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
      <header className="flex items-center justify-between gap-3 border-b border-[#1D212B] bg-[#0C0E12] px-4 py-3 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={() => dispatch({ type: "GO_HOME" })}
            className="flex shrink-0 items-center gap-2 rounded-lg px-2 py-1 text-xs font-semibold text-zinc-200 transition hover:bg-[#171B24]"
            title="Início"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-zinc-100 text-zinc-950">
              <Sparkles className="h-3 w-3" />
            </span>
            Aula prof isa
          </button>

          <span className="text-zinc-700">/</span>

          <h1 className="truncate text-sm font-medium text-zinc-100">{state.plano.tema}</h1>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => dispatch({ type: "GO_HOME" })}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232834] bg-[#13161C] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-[#1A1F29] hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Novo</span>
          </button>

          <button
            type="button"
            onClick={() => dispatch({ type: "TOGGLE_EDITING" })}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              state.isEditing
                ? "border-indigo-400 bg-indigo-500 text-white"
                : "border-[#232834] bg-[#13161C] text-zinc-300 hover:bg-[#1A1F29] hover:text-white"
            }`}
          >
            {state.isEditing ? <Check className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{state.isEditing ? "Concluir" : "Editar"}</span>
          </button>
        </div>
      </header>

      <div
        className={`relative grid flex-1 grid-cols-1 gap-3 p-3 lg:min-h-0 ${
          sourcesOpen ? "lg:grid-cols-[290px_minmax(0,1fr)]" : "lg:grid-cols-1"
        }`}
      >
        {sourcesOpen && (
          <div className="lg:min-h-0">
            <SourcesPane
              plano={state.plano}
              activeNotebookId={state.activeNotebookId}
              notebooks={state.notebooks}
              selectedKeywords={state.selectedKeywords}
              selectedConcepts={state.selectedConcepts}
              onToggleKeyword={(termo) =>
                dispatch({ type: "TOGGLE_KEYWORD_SOURCE", termo })
              }
              onToggleConcept={(nome) =>
                dispatch({ type: "TOGGLE_CONCEPT_SOURCE", nome })
              }
              onOpenNotebook={(notebookId) => {
                setSourcesOpen(false);
                dispatch({ type: "OPEN_NOTEBOOK", notebookId });
              }}
              onDeleteNotebook={(notebookId) =>
                dispatch({ type: "DELETE_NOTEBOOK", notebookId })
              }
              onClose={() => setSourcesOpen(false)}
            />
          </div>
        )}

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#1E232E] bg-[#12151B] lg:min-h-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E232E] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setSourcesOpen((prev) => !prev)}
                className={`mr-1 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  sourcesOpen
                    ? "border-zinc-600 bg-[#1D222D] text-zinc-100"
                    : "border-[#232834] bg-[#151922] text-zinc-300 hover:border-zinc-600 hover:text-white"
                }`}
                title={sourcesOpen ? "Fechar fontes" : "Abrir fontes"}
              >
                {sourcesOpen ? (
                  <PanelLeftClose className="h-3.5 w-3.5" />
                ) : (
                  <PanelLeftOpen className="h-3.5 w-3.5" />
                )}
                Fontes
                <span className="text-[11px] text-zinc-500">({activeSourcesCount})</span>
              </button>

              {CANVAS_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeCanvasView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => dispatch({ type: "SET_CANVAS_VIEW", view: tab.id })}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? "bg-[#1D222D] text-zinc-100"
                        : "text-zinc-400 hover:bg-[#171B24] hover:text-zinc-200"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {state.error && (
            <div className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 px-3.5 py-2 text-xs text-rose-200">
              <span className="flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {state.error}
              </span>
              <button
                type="button"
                onClick={() => dispatch({ type: "CLEAR_ERROR" })}
                className="font-medium underline"
              >
                Fechar
              </button>
            </div>
          )}

          <div className="studio-scroll flex-1 overflow-y-auto bg-[#0F1218] p-4 sm:p-6">
            {activeCanvasView === "estrutura" && (
              <EnemStructureView
                plano={state.plano}
                focusedSection={state.focusedSection}
                isEditing={state.isEditing}
                onChangePlano={(plano) => dispatch({ type: "UPDATE_PLANO", plano })}
                onSelectSection={(section) =>
                  dispatch({ type: "FOCUS_SECTION", section })
                }
              />
            )}

            {activeCanvasView === "mapa" && (
              <MindMap
                root={state.plano.mapaMental}
                onJumpToSection={handleFocusSection}
              />
            )}

            {activeCanvasView === "repertorios" && (
              <RepertoriosHub plano={state.plano} />
            )}
          </div>

          <NotebookChatBar
            plano={state.plano}
            chat={state.chat}
            chatLoading={state.chatLoading}
            activeSourcesCount={activeSourcesCount}
            onAsk={handleAskNotebook}
          />
        </section>
      </div>
    </div>
  );
}
