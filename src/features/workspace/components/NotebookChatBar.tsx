"use client";

import { FormEvent, useState } from "react";
import {
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Loader2,
  MessageSquareText,
} from "lucide-react";
import type { ChatTurn, EnemPlanoRedacao } from "@/domain/enem/types";
import { buildSuggestedPrompts } from "@/domain/notebook/assistant";

interface NotebookChatBarProps {
  plano: EnemPlanoRedacao;
  chat: ChatTurn[];
  chatLoading: boolean;
  activeSourcesCount: number;
  onAsk: (question: string) => void;
}

export function NotebookChatBar({
  plano,
  chat,
  chatLoading,
  activeSourcesCount,
  onAsk,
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
    <div className="border-t border-[var(--border-hairline)] bg-[var(--surface-panel)]">
      {expanded && (
        <div className="studio-scroll max-h-72 space-y-3 overflow-y-auto border-b border-[var(--border-hairline)] bg-[var(--surface-input)] px-4 py-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[var(--ink-secondary)]">
              Assistente do caderno ({activeSourcesCount} fontes)
            </span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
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
                    ? "bg-[var(--ink-primary)] text-[var(--surface-canvas)]"
                    : "border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-primary)]"
                }`}
              >
                <p className="whitespace-pre-line">{turn.content}</p>
                {turn.role === "assistant" && (
                  <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2">
                    <div className="flex flex-wrap gap-1">
                      {turn.citations?.map((cite) => (
                        <span
                          key={cite}
                          className="rounded bg-[var(--surface-active)] px-1.5 py-0.5 text-[10px] text-[var(--ink-secondary)]"
                        >
                          {cite}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {chatLoading && (
            <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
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
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)] transition hover:border-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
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
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-2 text-[11px] text-[var(--ink-primary)] hover:bg-[var(--surface-active)]"
            title="Abrir conversa do caderno"
          >
            <MessageSquareText className="h-3.5 w-3.5 text-[var(--ink-secondary)]" />
            {expanded ? (
              <ChevronDown className="h-3 w-3 text-[var(--ink-muted)]" />
            ) : (
              <ChevronUp className="h-3 w-3 text-[var(--ink-muted)]" />
            )}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pergunte sobre tese, D1, D2, repertórios ou Conclusão..."
            className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-input)] px-3.5 py-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] outline-none transition focus:border-[var(--ink-muted)]"
          />

          <button
            type="submit"
            disabled={chatLoading || !input.trim()}
            aria-label="Enviar pergunta"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--ink-primary)] text-[var(--surface-canvas)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-35"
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
