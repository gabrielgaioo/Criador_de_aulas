"use client";

import { FormEvent, useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  Image as ImageIcon,
  Network,
  Plus,
  Target,
  Trash2,
} from "lucide-react";
import type {
  CanvasView,
  EnemPlanoRedacao,
  EnemSectionId,
  NotebookNote,
  NoteTag,
} from "@/types/enem";
import { formatNotesExport } from "@/lib/notebook-assistant";

interface StudioPaneProps {
  plano: EnemPlanoRedacao;
  canvasView: CanvasView;
  notes: NotebookNote[];
  onSelectCanvasView: (view: CanvasView) => void;
  onFocusSection: (section: EnemSectionId) => void;
  onAddNote: (titulo: string, conteudo: string, tag: NoteTag) => void;
  onRemoveNote: (id: string) => void;
}

export function StudioPane({
  plano,
  canvasView,
  notes,
  onSelectCanvasView,
  onFocusSection,
  onAddNote,
  onRemoveNote,
}: StudioPaneProps) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [copiedNotes, setCopiedNotes] = useState(false);

  const handleSaveNote = (e: FormEvent) => {
    e.preventDefault();
    if (!conteudo.trim()) return;
    onAddNote(titulo.trim() || "Anotação", conteudo.trim(), "Nota livre");
    setTitulo("");
    setConteudo("");
    setComposerOpen(false);
  };

  const handleCopyAllNotes = async () => {
    if (notes.length === 0) return;
    await navigator.clipboard.writeText(formatNotesExport(plano.tema, notes));
    setCopiedNotes(true);
    setTimeout(() => setCopiedNotes(false), 1800);
  };

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-[#1E232E] bg-[#12151B]">
      <div className="flex items-center justify-between border-b border-[#1E232E] px-4 py-3.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Estúdio</h2>
      </div>

      <div className="studio-scroll flex-1 space-y-6 overflow-y-auto px-3.5 py-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSelectCanvasView("mapa")}
            className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
              canvasView === "mapa"
                ? "border-zinc-500 bg-[#1B202B] text-white"
                : "border-[#1F2430] bg-[#161921] text-zinc-300 hover:border-zinc-700 hover:text-white"
            }`}
          >
            <Network className="h-4 w-4 text-indigo-400" />
            <span className="mt-2.5 text-xs font-medium">Mapa Mental</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectCanvasView("repertorios")}
            className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
              canvasView === "repertorios"
                ? "border-zinc-500 bg-[#1B202B] text-white"
                : "border-[#1F2430] bg-[#161921] text-zinc-300 hover:border-zinc-700 hover:text-white"
            }`}
          >
            <BookOpen className="h-4 w-4 text-violet-400" />
            <span className="mt-2.5 text-xs font-medium">Repertórios</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectCanvasView("imagens")}
            className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
              canvasView === "imagens"
                ? "border-zinc-500 bg-[#1B202B] text-white"
                : "border-[#1F2430] bg-[#161921] text-zinc-300 hover:border-zinc-700 hover:text-white"
            }`}
          >
            <ImageIcon className="h-4 w-4 text-amber-400" />
            <span className="mt-2.5 text-xs font-medium">Imagens</span>
          </button>

          <button
            type="button"
            onClick={() => onFocusSection("conclusao")}
            className="flex flex-col items-start rounded-xl border border-[#1F2430] bg-[#161921] p-3 text-left text-zinc-300 transition hover:border-zinc-700 hover:text-white"
          >
            <Target className="h-4 w-4 text-rose-400" />
            <span className="mt-2.5 text-xs font-medium">Proposta C5</span>
          </button>
        </div>

        <section>
          <div className="mb-2.5 flex items-center justify-between px-0.5">
            <span className="text-[11px] font-medium text-zinc-400">
              Notas ({notes.length})
            </span>
            <div className="flex items-center gap-1.5">
              {notes.length > 0 && (
                <button
                  type="button"
                  onClick={handleCopyAllNotes}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-zinc-400 hover:bg-[#1A1E28] hover:text-zinc-200"
                >
                  {copiedNotes ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copiedNotes ? "Copiado" : "Copiar"}
                </button>
              )}
              <button
                type="button"
                onClick={() => setComposerOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#242A36] bg-[#171B24] px-2 py-1 text-[11px] font-medium text-zinc-200 transition hover:bg-[#1E2330]"
              >
                <Plus className="h-3 w-3" />
                Nova
              </button>
            </div>
          </div>

          {composerOpen && (
            <form
              onSubmit={handleSaveNote}
              className="mb-3 space-y-2 rounded-xl border border-[#272D3B] bg-[#161A22] p-3"
            >
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Título"
                className="w-full rounded-lg border border-[#242A36] bg-[#0F1218] px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-zinc-500"
              />
              <textarea
                rows={3}
                value={conteudo}
                onChange={(e) => setConteudo(e.target.value)}
                placeholder="Escreva sua anotação..."
                className="w-full rounded-lg border border-[#242A36] bg-[#0F1218] px-2.5 py-1.5 text-xs leading-relaxed text-zinc-200 placeholder-zinc-500 outline-none focus:border-zinc-500"
              />
              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="rounded-lg px-2.5 py-1 text-[11px] text-zinc-400 hover:text-zinc-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-zinc-100 px-3 py-1 text-[11px] font-semibold text-zinc-950 hover:bg-white"
                >
                  Salvar
                </button>
              </div>
            </form>
          )}

          {notes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#232834] px-4 py-6 text-center">
              <p className="text-xs text-zinc-400">Nenhuma nota fixada ainda.</p>
              <p className="mt-1 text-[11px] text-zinc-500">
                Use &ldquo;Fixar&rdquo; em qualquer bloco para salvar seu rascunho aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {notes.map((note) => (
                <article
                  key={note.id}
                  className="group rounded-xl border border-[#1F2430] bg-[#161921] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-medium text-zinc-400">{note.tag}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveNote(note.id)}
                      aria-label={`Remover ${note.titulo}`}
                      className="text-zinc-500 opacity-0 transition hover:text-rose-400 group-hover:opacity-100 focus:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <h3 className="mt-1 text-xs font-semibold text-zinc-100">{note.titulo}</h3>
                  <p className="mt-1 whitespace-pre-line text-[11px] leading-relaxed text-zinc-400">
                    {note.conteudo}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}
