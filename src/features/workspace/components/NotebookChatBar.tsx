"use client";

import { FormEvent, useState } from "react";
import {
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Loader2,
  MessageSquareText,
  Pin,
} from "lucide-react";
import type { ChatTurn, EnemPlanoRedacao, NoteTag } from "@/domain/enem/types";
import { buildSuggestedPrompts } from "@/domain/notebook/assistant";

interface NotebookChatBarProps {
  plano: EnemPlanoRedacao;
  chat: ChatTurn[];
  chatLoading: boolean;
  activeSourcesCount: number;
  onAsk: (question: string) => void;
  onPinNote?: (titulo: string, conteudo: string, tag: NoteTag) => void;
}

export function NotebookChatBar({
  plano,
  chat,
  chatLoading,
  activeSourcesCount,
  onAsk,
  onPinNote,
}: NotebookChatBarProps) {
  const [input, setInput] = useState("");
  const [expanded, setExpanded] = useState(false);

  const suggestions = buildSuggestedPrompts(plano);

  const submitQuestion = (question: string) => {
    const clean = question.trim();
    if (!clean || chatLoading) return;
    setExpanded(true);
    setInput("");
    onAsk(clean);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitQuestion(input);
  };

  return (
    <div className="border-t border-[#1E232E] bg-[#12151B]">
      {expanded && (
        <div className="studio-scroll max-h-72 space-y-3 overflow-y-auto border-b border-[#1E232E] bg-[#0F1218] px-4 py-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-400">
              Assistente do caderno ({activeSourcesCount} fontes)
            </span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-200"
            >
              Fechar
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>

          {chat.map((turn) => (
            <div
              key={turn.id}
              className={`flex ${turn.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  turn.role === "user"
                    ? "bg-zinc-100 text-zinc-950"
                    : "border border-[#232834] bg-[#161A22] text-zinc-200"
                }`}
              >
                <p className="whitespace-pre-line">{turn.content}</p>
                {turn.role === "assistant" && (
                  <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#222733] pt-2">
                    <div className="flex flex-wrap gap-1">
                      {turn.citations?.map((cite) => (
                        <span
                          key={cite}
                          className="rounded bg-[#1F2430] px-1.5 py-0.5 text-[10px] text-zinc-400"
                        >
                          {cite}
                        </span>
                      ))}
                    </div>
                    {onPinNote && (
                      <button
                        type="button"
                        onClick={() =>
                          onPinNote("Resposta do Caderno", turn.content, "Nota livre")
                        }
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-zinc-300 hover:text-white"
                      >
                        <Pin className="h-3 w-3" />
                        Fixar
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {chatLoading && (
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Consultando fontes...
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 pt-1">
            {suggestions.slice(0, 3).map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => submitQuestion(prompt)}
                className="rounded-full border border-[#242A36] bg-[#151922] px-2.5 py-1 text-[11px] text-zinc-400 transition hover:border-zinc-600 hover:text-zinc-200"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="px-4 py-3">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#232834] bg-[#161A22] px-2.5 py-2 text-[11px] text-zinc-300 hover:bg-[#1C212C]"
            title="Abrir conversa do caderno"
          >
            <MessageSquareText className="h-3.5 w-3.5 text-zinc-400" />
            {expanded ? (
              <ChevronDown className="h-3 w-3 text-zinc-500" />
            ) : (
              <ChevronUp className="h-3 w-3 text-zinc-500" />
            )}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pergunte sobre tese, D1, D2, repertórios ou Conclusão..."
            className="min-w-0 flex-1 rounded-xl border border-[#232834] bg-[#0F1218] px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-zinc-500"
          />

          <button
            type="submit"
            disabled={chatLoading || !input.trim()}
            aria-label="Enviar pergunta"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-950 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            {chatLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ArrowUp className="h-4 w-4" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
