"use client";

import { FormEvent, useEffect, useReducer, useRef, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  Layers,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  Sparkles,
} from "lucide-react";
import type { CanvasView } from "@/domain/enem/types";
import { parseClientPlanoPayload } from "@/domain/enem/validation";
import { buildGroundedReply, createTurnId } from "@/domain/notebook/assistant";
import { loadSavedNotebooks, persistSavedNotebooks } from "@/infrastructure/storage/notebook-storage";
import { HomeIdleView, HomeLoadingView } from "@/features/home/HomeView";
import { ApiTestButton } from "@/features/workspace/components/ApiTestButton";
import { EnemStructureView } from "@/features/workspace/components/EnemStructureView";
import { MindMap } from "@/features/workspace/components/MindMap";
import { NotebookChatBar } from "@/features/workspace/components/NotebookChatBar";
import { RepertoriosHub } from "@/features/workspace/components/RepertoriosHub";
import { SourcesPane } from "@/features/workspace/components/SourcesPane";
import { ThemeToggle } from "@/features/workspace/components/ThemeToggle";
import {
  buildExploreRequestBody,
  initialWorkspaceState,
  workspaceReducer,
  type StructureBlockId,
} from "@/features/workspace/workspace-reducer";

const CANVAS_TABS: Array<{ id: CanvasView; label: string; icon: typeof Layers }> = [
  { id: "estrutura", label: "Modelo ENEM", icon: Layers },
  { id: "mapa", label: "Mapa Mental", icon: Network },
  { id: "repertorios", label: "Repertórios", icon: BookOpen },
];

export function WorkspaceShell() {
  const [state, dispatch] = useReducer(workspaceReducer, initialWorkspaceState);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const hydratedRef = useRef(false);
  const generationAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const saved = loadSavedNotebooks();
    hydratedRef.current = true;
    if (saved.length > 0) {
      dispatch({ type: "HYDRATE_NOTEBOOKS", notebooks: saved });
    }
  }, []);

  useEffect(() => {
    return () => {
      generationAbortRef.current?.abort();
    };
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

    generationAbortRef.current?.abort();
    const controller = new AbortController();
    generationAbortRef.current = controller;

    dispatch({ type: "START_GENERATION", tema: clean });

    try {
      const res = await fetch("/api/gerar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tema: clean }),
        signal: controller.signal,
      });
      const data: unknown = await res.json().catch(() => null);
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
      if (
        (err instanceof DOMException && err.name === "AbortError") ||
        (err instanceof Error && err.name === "AbortError")
      ) {
        return;
      }
      dispatch({
        type: "GENERATION_FAILURE",
        error: err instanceof Error ? err.message : "Erro inesperado ao montar o caderno.",
      });
    } finally {
      if (generationAbortRef.current === controller) {
        generationAbortRef.current = null;
      }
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

    const requestBody = buildExploreRequestBody(
      question,
      state.plano,
      state.selectedKeywords,
      state.selectedConcepts
    );

    try {
      const res = await fetch("/api/explorar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      const data: unknown = await res.json().catch(() => null);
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

      const fallback = buildGroundedReply(state.plano, question, requestBody.selectedSources);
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
      const fallback = buildGroundedReply(state.plano, question, requestBody.selectedSources);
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

  const handleFocusSection = (section: StructureBlockId) => {
    dispatch({ type: "FOCUS_SECTION", section });
  };

  const handleGoHome = () => {
    generationAbortRef.current?.abort();
    dispatch({ type: "GO_HOME" });
  };

  const handleOpenNotebook = (notebookId: string) => {
    generationAbortRef.current?.abort();
    setSourcesOpen(false);
    dispatch({ type: "OPEN_NOTEBOOK", notebookId });
  };

  if (state.kind === "idle") {
    return (
      <HomeIdleView
        draftTema={state.draftTema}
        error={state.error}
        notebooks={state.notebooks}
        onChangeDraftTema={(value) => dispatch({ type: "SET_DRAFT_TEMA", value })}
        onSubmitTema={handleSubmitTema}
        onGenerateTema={gerarPlano}
        onOpenNotebook={handleOpenNotebook}
        onDeleteNotebook={(notebookId) => dispatch({ type: "DELETE_NOTEBOOK", notebookId })}
      />
    );
  }

  if (state.kind === "loading") {
    return <HomeLoadingView pendingTema={state.pendingTema} />;
  }

  const activeSourcesCount = state.selectedKeywords.length + state.selectedConcepts.length;

  const gridColumnsClass = sourcesOpen
    ? "lg:grid-cols-[290px_minmax(0,1fr)]"
    : "lg:grid-cols-1";

  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
      <header className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-3 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={handleGoHome}
            className="flex shrink-0 items-center gap-2 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--surface-active)]"
            title="Início"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[var(--ink-primary)] text-[var(--surface-canvas)]">
              <Sparkles className="h-3 w-3" />
            </span>
            EasyClasses
          </button>

          <span className="text-[var(--ink-muted)]">/</span>

          <h1 className="truncate text-sm font-medium text-[var(--ink-primary)]">{state.plano.tema}</h1>

          <span
            title={
              state.plano.modoDemo
                ? "Conteúdo ilustrativo de demonstração (configure GEMINI_API_KEY para IA real)"
                : "Plano gerado pela API do Gemini com auditoria pedagógica ENEM"
            }
            className={`inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
              state.plano.modoDemo
                ? "border-amber-500/40 bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300"
                : "border-emerald-500/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300"
            }`}
          >
            {state.plano.modoDemo ? "Modo Demo" : "IA Gemini"}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <ApiTestButton />
          <ThemeToggle />

          <button
            type="button"
            onClick={handleGoHome}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--surface-active)] hover:text-[var(--ink-primary)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Novo</span>
          </button>

          <button
            type="button"
            onClick={() => dispatch({ type: "TOGGLE_EDITING" })}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              state.isEditing
                ? "border-indigo-500 bg-indigo-600 text-white"
                : "border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--ink-secondary)] hover:bg-[var(--surface-active)] hover:text-[var(--ink-primary)]"
            }`}
          >
            {state.isEditing ? <Check className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{state.isEditing ? "Concluir" : "Editar"}</span>
          </button>
        </div>
      </header>

      <div className={`relative grid flex-1 grid-cols-1 gap-3 p-3 lg:min-h-0 ${gridColumnsClass}`}>
        {sourcesOpen && (
          <div className="lg:min-h-0">
            <SourcesPane
              plano={state.plano}
              activeNotebookId={state.activeNotebookId}
              notebooks={state.notebooks}
              selectedKeywords={state.selectedKeywords}
              selectedConcepts={state.selectedConcepts}
              onToggleKeyword={(termo) => dispatch({ type: "TOGGLE_KEYWORD_SOURCE", termo })}
              onToggleConcept={(nome) => dispatch({ type: "TOGGLE_CONCEPT_SOURCE", nome })}
              onOpenNotebook={handleOpenNotebook}
              onDeleteNotebook={(notebookId) => dispatch({ type: "DELETE_NOTEBOOK", notebookId })}
              onClose={() => setSourcesOpen(false)}
            />
          </div>
        )}

        <section className="flex flex-col overflow-x-clip rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] lg:min-h-0 lg:overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                aria-expanded={sourcesOpen}
                onClick={() => setSourcesOpen((prev) => !prev)}
                className={`mr-1 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  sourcesOpen
                    ? "border-[var(--ink-muted)] bg-[var(--surface-active)] text-[var(--ink-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                }`}
                title={sourcesOpen ? "Fechar fontes" : "Abrir fontes"}
              >
                {sourcesOpen ? (
                  <PanelLeftClose className="h-3.5 w-3.5" />
                ) : (
                  <PanelLeftOpen className="h-3.5 w-3.5" />
                )}
                Fontes
                <span className="text-[11px] text-[var(--ink-muted)]">({activeSourcesCount})</span>
              </button>

              <div
                role="tablist"
                aria-label="Visualizações do caderno"
                className="flex flex-wrap items-center gap-1"
              >
                {CANVAS_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = state.canvasView === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => dispatch({ type: "SET_CANVAS_VIEW", view: tab.id })}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? "bg-[var(--surface-active)] text-[var(--ink-primary)]"
                          : "text-[var(--ink-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {state.error && (
            <div className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-50 px-3.5 py-2 text-xs text-rose-800 dark:bg-rose-950/30 dark:text-rose-200">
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

          {state.canvasView === "estrutura" ? (
            <EnemStructureView
              plano={state.plano}
              focusedSection={state.focusedSection}
              isEditing={state.isEditing}
              onChangePlano={(plano) => dispatch({ type: "UPDATE_PLANO", plano })}
              onSelectSection={handleFocusSection}
            />
          ) : (
            <div className="studio-scroll flex-1 bg-[var(--surface-canvas)] p-4 sm:p-6 lg:min-h-0 lg:overflow-y-auto">
              {state.canvasView === "mapa" && (
                <MindMap root={state.plano.mapaMental} onJumpToSection={handleFocusSection} />
              )}

              {state.canvasView === "repertorios" && <RepertoriosHub plano={state.plano} />}
            </div>
          )}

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
