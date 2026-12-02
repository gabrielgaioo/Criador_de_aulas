import { deriveMindMap } from "@/domain/enem/mind-map";
import type {
  CanvasView,
  ChatTurn,
  EnemPlanoRedacao,
  EnemSectionId,
  NotebookNote,
  NoteTag,
  SavedNotebook,
  SelectedSources,
} from "@/domain/enem/types";
import { buildInitialChat, createNoteId } from "@/domain/notebook/assistant";

export function buildExploreRequestBody(
  pergunta: string,
  plano: EnemPlanoRedacao,
  selectedKeywords: string[],
  selectedConcepts: string[]
): {
  pergunta: string;
  plano: EnemPlanoRedacao;
  selectedSources: SelectedSources;
} {
  return {
    pergunta,
    plano,
    selectedSources: {
      keywords: [...selectedKeywords],
      concepts: [...selectedConcepts],
    },
  };
}

export function buildMarkdownFilename(tema: string): string {
  const slug = tema
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");
  return `aula-prof-isa-${slug || "redacao"}.md`;
}

export type WorkspaceState =
  | {
      kind: "idle";
      draftTema: string;
      notebooks: SavedNotebook[];
      error: string | null;
    }
  | {
      kind: "loading";
      draftTema: string;
      pendingTema: string;
      notebooks: SavedNotebook[];
      previousNotebookId: string | null;
    }
  | {
      kind: "ready";
      draftTema: string;
      activeNotebookId: string;
      plano: EnemPlanoRedacao;
      notes: NotebookNote[];
      chat: ChatTurn[];
      canvasView: CanvasView;
      focusedSection: EnemSectionId;
      isEditing: boolean;
      selectedKeywords: string[];
      selectedConcepts: string[];
      chatLoading: boolean;
      error: string | null;
      notebooks: SavedNotebook[];
    };

export type WorkspaceAction =
  | { type: "HYDRATE_NOTEBOOKS"; notebooks: SavedNotebook[] }
  | { type: "SET_DRAFT_TEMA"; value: string }
  | { type: "START_GENERATION"; tema: string }
  | { type: "GENERATION_SUCCESS"; plano: EnemPlanoRedacao }
  | { type: "GENERATION_FAILURE"; error: string }
  | { type: "OPEN_NOTEBOOK"; notebookId: string }
  | { type: "DELETE_NOTEBOOK"; notebookId: string }
  | { type: "GO_HOME" }
  | { type: "SET_CANVAS_VIEW"; view: CanvasView }
  | { type: "FOCUS_SECTION"; section: EnemSectionId }
  | { type: "TOGGLE_EDITING" }
  | { type: "UPDATE_PLANO"; plano: EnemPlanoRedacao }
  | { type: "TOGGLE_KEYWORD_SOURCE"; termo: string }
  | { type: "TOGGLE_CONCEPT_SOURCE"; nome: string }
  | { type: "ADD_NOTE"; titulo: string; conteudo: string; tag: NoteTag }
  | { type: "REMOVE_NOTE"; id: string }
  | { type: "APPEND_CHAT_USER"; turn: ChatTurn }
  | { type: "APPEND_CHAT_ASSISTANT"; turn: ChatTurn }
  | { type: "CLEAR_ERROR" };

export const initialWorkspaceState: WorkspaceState = {
  kind: "idle",
  draftTema: "",
  notebooks: [],
  error: null,
};

function upsertNotebook(
  notebooks: SavedNotebook[],
  updated: SavedNotebook
): SavedNotebook[] {
  const rest = notebooks.filter((item) => item.id !== updated.id);
  return [updated, ...rest].slice(0, 12);
}

function syncActiveNotebook(
  state: Extract<WorkspaceState, { kind: "ready" }>
): SavedNotebook[] {
  const updated: SavedNotebook = {
    id: state.activeNotebookId,
    updatedAt: new Date().toISOString(),
    plano: state.plano,
    notes: state.notes,
    chat: state.chat,
  };
  return upsertNotebook(state.notebooks, updated);
}

export function workspaceReducer(
  state: WorkspaceState,
  action: WorkspaceAction
): WorkspaceState {
  switch (action.type) {
    case "HYDRATE_NOTEBOOKS":
      return { ...state, notebooks: action.notebooks };

    case "SET_DRAFT_TEMA":
      return { ...state, draftTema: action.value };

    case "START_GENERATION":
      return {
        kind: "loading",
        draftTema: action.tema,
        pendingTema: action.tema,
        notebooks: state.notebooks,
        previousNotebookId:
          state.kind === "ready" ? state.activeNotebookId : null,
      };

    case "GENERATION_SUCCESS": {
      const id = `nb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const initialChat = buildInitialChat(action.plano);
      const saved: SavedNotebook = {
        id,
        updatedAt: new Date().toISOString(),
        plano: action.plano,
        notes: [],
        chat: initialChat,
      };
      return {
        kind: "ready",
        draftTema: action.plano.tema,
        activeNotebookId: id,
        plano: action.plano,
        notes: [],
        chat: initialChat,
        canvasView: "estrutura",
        focusedSection: "introducao",
        isEditing: false,
        selectedKeywords: action.plano.palavrasChave.map((k) => k.termo),
        selectedConcepts: action.plano.conceitos.map((c) => c.nome),
        chatLoading: false,
        error: null,
        notebooks: upsertNotebook(state.notebooks, saved),
      };
    }

    case "GENERATION_FAILURE": {
      if (state.kind === "loading" && state.previousNotebookId) {
        const previous = state.notebooks.find(
          (n) => n.id === state.previousNotebookId
        );
        if (previous) {
          return {
            kind: "ready",
            draftTema: state.draftTema,
            activeNotebookId: previous.id,
            plano: previous.plano,
            notes: previous.notes,
            chat: previous.chat,
            canvasView: "estrutura",
            focusedSection: "introducao",
            isEditing: false,
            selectedKeywords: previous.plano.palavrasChave.map((k) => k.termo),
            selectedConcepts: previous.plano.conceitos.map((c) => c.nome),
            chatLoading: false,
            error: action.error,
            notebooks: state.notebooks,
          };
        }
      }
      return {
        kind: "idle",
        draftTema: state.draftTema,
        notebooks: state.notebooks,
        error: action.error,
      };
    }

    case "OPEN_NOTEBOOK": {
      const target = state.notebooks.find((n) => n.id === action.notebookId);
      if (!target) return state;
      return {
        kind: "ready",
        draftTema: target.plano.tema,
        activeNotebookId: target.id,
        plano: target.plano,
        notes: target.notes,
        chat:
          target.chat.length > 0 ? target.chat : buildInitialChat(target.plano),
        canvasView: "estrutura",
        focusedSection: "introducao",
        isEditing: false,
        selectedKeywords: target.plano.palavrasChave.map((k) => k.termo),
        selectedConcepts: target.plano.conceitos.map((c) => c.nome),
        chatLoading: false,
        error: null,
        notebooks: state.notebooks,
      };
    }

    case "DELETE_NOTEBOOK": {
      const remaining = state.notebooks.filter(
        (n) => n.id !== action.notebookId
      );
      if (state.kind === "ready" && state.activeNotebookId === action.notebookId) {
        return {
          kind: "idle",
          draftTema: "",
          notebooks: remaining,
          error: null,
        };
      }
      return { ...state, notebooks: remaining };
    }

    case "GO_HOME":
      return {
        kind: "idle",
        draftTema: "",
        notebooks: state.notebooks,
        error: null,
      };

    case "SET_CANVAS_VIEW":
      if (state.kind !== "ready") return state;
      return { ...state, canvasView: action.view };

    case "FOCUS_SECTION":
      if (state.kind !== "ready") return state;
      return {
        ...state,
        canvasView: "estrutura",
        focusedSection: action.section,
      };

    case "TOGGLE_EDITING":
      if (state.kind !== "ready") return state;
      return {
        ...state,
        canvasView: "estrutura",
        isEditing: !state.isEditing,
      };

    case "UPDATE_PLANO": {
      if (state.kind !== "ready") return state;
      const updatedPlano: EnemPlanoRedacao = {
        ...action.plano,
        mapaMental: deriveMindMap(action.plano.tema, action.plano.estruturaEnem),
      };
      const next: Extract<WorkspaceState, { kind: "ready" }> = {
        ...state,
        plano: updatedPlano,
      };
      return { ...next, notebooks: syncActiveNotebook(next) };
    }

    case "TOGGLE_KEYWORD_SOURCE": {
      if (state.kind !== "ready") return state;
      const exists = state.selectedKeywords.includes(action.termo);
      return {
        ...state,
        selectedKeywords: exists
          ? state.selectedKeywords.filter((t) => t !== action.termo)
          : [...state.selectedKeywords, action.termo],
      };
    }

    case "TOGGLE_CONCEPT_SOURCE": {
      if (state.kind !== "ready") return state;
      const exists = state.selectedConcepts.includes(action.nome);
      return {
        ...state,
        selectedConcepts: exists
          ? state.selectedConcepts.filter((n) => n !== action.nome)
          : [...state.selectedConcepts, action.nome],
      };
    }

    case "ADD_NOTE": {
      if (state.kind !== "ready") return state;
      const newNote: NotebookNote = {
        id: createNoteId(),
        titulo: action.titulo.trim() || "Nota sem título",
        conteudo: action.conteudo.trim(),
        tag: action.tag,
        criadaEm: new Date().toISOString(),
      };
      const next: Extract<WorkspaceState, { kind: "ready" }> = {
        ...state,
        notes: [newNote, ...state.notes],
      };
      return { ...next, notebooks: syncActiveNotebook(next) };
    }

    case "REMOVE_NOTE": {
      if (state.kind !== "ready") return state;
      const next: Extract<WorkspaceState, { kind: "ready" }> = {
        ...state,
        notes: state.notes.filter((n) => n.id !== action.id),
      };
      return { ...next, notebooks: syncActiveNotebook(next) };
    }

    case "APPEND_CHAT_USER": {
      if (state.kind !== "ready") return state;
      const next: Extract<WorkspaceState, { kind: "ready" }> = {
        ...state,
        chat: [...state.chat, action.turn],
        chatLoading: true,
        error: null,
      };
      return { ...next, notebooks: syncActiveNotebook(next) };
    }

    case "APPEND_CHAT_ASSISTANT": {
      if (state.kind !== "ready") return state;
      const next: Extract<WorkspaceState, { kind: "ready" }> = {
        ...state,
        chat: [...state.chat, action.turn],
        chatLoading: false,
      };
      return { ...next, notebooks: syncActiveNotebook(next) };
    }

    case "CLEAR_ERROR":
      if (state.kind === "loading") return state;
      return { ...state, error: null };

    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}
