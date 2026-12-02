"use client";

import { FormEvent, useEffect, useReducer, useRef, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  Download,
  Layers,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  Sparkles,
  StickyNote,
} from "lucide-react";
import { formatMarkdownExport } from "@/domain/enem/export";
import type { CanvasView, EnemSectionId, NoteTag } from "@/domain/enem/types";
import { parseClientPlanoPayload } from "@/domain/enem/validation";
import { buildGroundedReply, createTurnId } from "@/domain/notebook/assistant";
import { loadSavedNotebooks, persistSavedNotebooks } from "@/infrastructure/storage/notebook-storage";
import { HomeIdleView, HomeLoadingView } from "@/features/home/HomeView";
import { EnemStructureView } from "@/features/workspace/components/EnemStructureView";
import { MindMap } from "@/features/workspace/components/MindMap";
import { NotebookChatBar } from "@/features/workspace/components/NotebookChatBar";
import { RepertoriosHub } from "@/features/workspace/components/RepertoriosHub";
import { SourcesPane } from "@/features/workspace/components/SourcesPane";
import { StudioPane } from "@/features/workspace/components/StudioPane";
import {
  buildExploreRequestBody,
  buildMarkdownFilename,
  initialWorkspaceState,
  workspaceReducer,
} from "@/features/workspace/workspace-reducer";

const CANVAS_TABS: Array<{ id: CanvasView; label: string; icon: typeof Layers }> = [
  { id: "estrutura", label: "Modelo ENEM", icon: Layers },
  { id: "mapa", label: "Mapa Mental", icon: Network },
  { id: "repertorios", label: "Repertórios", icon: BookOpen },
];

export function WorkspaceShell() {
  const [state, dispatch] = useReducer(workspaceReducer, initialWorkspaceState);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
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
      setNotesOpen(false);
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

  const handleFocusSection = (section: EnemSectionId) => {
    dispatch({ type: "FOCUS_SECTION", section });
    setTimeout(() => {
      document.getElementById(`sec-${section}`)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
  };

  const handlePinNote = (titulo: string, conteudo: string, tag: NoteTag) => {
    dispatch({ type: "ADD_NOTE", titulo, conteudo, tag });
  };

  const handleGoHome = () => {
    generationAbortRef.current?.abort();
    dispatch({ type: "GO_HOME" });
  };

  const handleOpenNotebook = (notebookId: string) => {
    generationAbortRef.current?.abort();
    setSourcesOpen(false);
    setNotesOpen(false);
    dispatch({ type: "OPEN_NOTEBOOK", notebookId });
  };

  const handleExportMarkdown = () => {
    if (state.kind !== "ready") return;
    const content = formatMarkdownExport(state.plano);
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = buildMarkdownFilename(state.plano.tema);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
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

  const gridColumnsClass =
    sourcesOpen && notesOpen
      ? "lg:grid-cols-[290px_minmax(0,1fr)_310px]"
      : sourcesOpen
        ? "lg:grid-cols-[290px_minmax(0,1fr)]"
        : notesOpen
          ? "lg:grid-cols-[minmax(0,1fr)_310px]"
          : "lg:grid-cols-1";

  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
      <header className="flex items-center justify-between gap-3 border-b border-[#1D212B] bg-[#0C0E12] px-4 py-3 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={handleGoHome}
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

          <span
            title={
              state.plano.modoDemo
                ? "Conteúdo ilustrativo de demonstração (configure GEMINI_API_KEY para IA real)"
                : "Plano gerado pela API do Gemini com auditoria pedagógica ENEM"
            }
            className={`inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
              state.plano.modoDemo
                ? "border-amber-500/30 bg-amber-950/30 text-amber-300"
                : "border-emerald-500/30 bg-emerald-950/30 text-emerald-300"
            }`}
          >
            {state.plano.modoDemo ? "Modo Demo" : "IA Gemini"}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232834] bg-[#13161C] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-[#1A1F29] hover:text-white"
            title="Exportar roteiro da aula em Markdown (.md)"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Exportar .md</span>
          </button>

          <button
            type="button"
            onClick={handleGoHome}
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
              onPinNote={handlePinNote}
              onOpenNotebook={handleOpenNotebook}
              onDeleteNotebook={(notebookId) => dispatch({ type: "DELETE_NOTEBOOK", notebookId })}
              onClose={() => setSourcesOpen(false)}
            />
          </div>
        )}

        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#1E232E] bg-[#12151B] lg:min-h-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E232E] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                aria-expanded={sourcesOpen}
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

            <button
              type="button"
              aria-expanded={notesOpen}
              onClick={() => setNotesOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                notesOpen
                  ? "border-zinc-600 bg-[#1D222D] text-zinc-100"
                  : "border-[#232834] bg-[#151922] text-zinc-300 hover:border-zinc-600 hover:text-white"
              }`}
              title={notesOpen ? "Fechar notas fixadas" : "Abrir notas fixadas"}
            >
              <StickyNote className="h-3.5 w-3.5" />
              Notas
              <span className="text-[11px] text-zinc-500">({state.notes.length})</span>
            </button>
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
            {state.canvasView === "estrutura" && (
              <EnemStructureView
                plano={state.plano}
                focusedSection={state.focusedSection}
                isEditing={state.isEditing}
                onChangePlano={(plano) => dispatch({ type: "UPDATE_PLANO", plano })}
                onPinNote={handlePinNote}
                onSelectSection={(section) => dispatch({ type: "FOCUS_SECTION", section })}
              />
            )}

            {state.canvasView === "mapa" && (
              <MindMap root={state.plano.mapaMental} onJumpToSection={handleFocusSection} />
            )}

            {state.canvasView === "repertorios" && (
              <RepertoriosHub plano={state.plano} onPinNote={handlePinNote} />
            )}
          </div>

          <NotebookChatBar
            plano={state.plano}
            chat={state.chat}
            chatLoading={state.chatLoading}
            activeSourcesCount={activeSourcesCount}
            onAsk={handleAskNotebook}
            onPinNote={handlePinNote}
          />
        </section>

        {notesOpen && (
          <div className="lg:min-h-0">
            <StudioPane
              plano={state.plano}
              canvasView={state.canvasView}
              notes={state.notes}
              onSelectCanvasView={(view) => dispatch({ type: "SET_CANVAS_VIEW", view })}
              onFocusSection={handleFocusSection}
              onAddNote={handlePinNote}
              onRemoveNote={(id) => dispatch({ type: "REMOVE_NOTE", id })}
              onClose={() => setNotesOpen(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
