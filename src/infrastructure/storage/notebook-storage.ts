import type { ChatTurn, NotebookNote, NoteTag, SavedNotebook } from "@/domain/enem/types";
import { parseClientPlanoPayload } from "@/domain/enem/validation";

const STORAGE_KEY = "enemnote.notebooks.v1";

const VALID_TAGS: readonly NoteTag[] = [
  "Tese",
  "Argumento",
  "Repertório",
  "Intervenção",
  "Conceito",
  "Palavra-chave",
  "Nota livre",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseNote(raw: unknown): NotebookNote | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== "string" || typeof raw.titulo !== "string" || typeof raw.conteudo !== "string") {
    return null;
  }
  const tag =
    typeof raw.tag === "string" && VALID_TAGS.includes(raw.tag as NoteTag)
      ? (raw.tag as NoteTag)
      : "Nota livre";
  return {
    id: raw.id,
    titulo: raw.titulo,
    conteudo: raw.conteudo,
    tag,
    criadaEm: typeof raw.criadaEm === "string" ? raw.criadaEm : new Date().toISOString(),
  };
}

function parseChatTurn(raw: unknown): ChatTurn | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== "string" || typeof raw.content !== "string") return null;
  if (raw.role !== "user" && raw.role !== "assistant") return null;
  const citations = Array.isArray(raw.citations)
    ? raw.citations.filter((c): c is string => typeof c === "string")
    : undefined;
  return {
    id: raw.id,
    role: raw.role,
    content: raw.content,
    citations,
  };
}

export function loadSavedNotebooks(): SavedNotebook[] {
  if (typeof window === "undefined") return [];
  try {
    const rawText = window.localStorage.getItem(STORAGE_KEY);
    if (!rawText) return [];
    const parsed: unknown = JSON.parse(rawText);
    if (!Array.isArray(parsed)) return [];
    const results: SavedNotebook[] = [];
    for (const item of parsed) {
      if (!isRecord(item) || typeof item.id !== "string") continue;
      const planoRes = parseClientPlanoPayload(item.plano);
      if (!planoRes.ok) continue;
      const notes = Array.isArray(item.notes)
        ? item.notes.map(parseNote).filter((n): n is NotebookNote => n !== null)
        : [];
      const chat = Array.isArray(item.chat)
        ? item.chat.map(parseChatTurn).filter((c): c is ChatTurn => c !== null)
        : [];
      results.push({
        id: item.id,
        updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : new Date().toISOString(),
        plano: planoRes.value,
        notes,
        chat,
      });
    }
    return results.slice(0, 12);
  } catch {
    return [];
  }
}

export function persistSavedNotebooks(notebooks: SavedNotebook[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notebooks.slice(0, 12)));
  } catch {
    // Ignore storage quota errors silently in local cache
  }
}
