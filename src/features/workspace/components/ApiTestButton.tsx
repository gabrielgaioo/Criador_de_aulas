"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, Loader2, X } from "lucide-react";

interface ApiTestUsage {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

interface ApiTestPayload {
  ok?: unknown;
  mode?: unknown;
  model?: unknown;
  latencyMs?: unknown;
  status?: unknown;
  reply?: unknown;
  message?: unknown;
  error?: unknown;
  usage?: unknown;
}

type ApiTestResult =
  | {
      kind: "gemini";
      model: string;
      latencyMs: number;
      totalTokens: number;
      reply?: string;
    }
  | {
      kind: "demo";
      message?: string;
    }
  | {
      kind: "error";
      status: number | string;
      model: string;
      latencyMs: number;
      message: string;
    };

type ApiTestState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; open: boolean; result: ApiTestResult };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readOptionalText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

function parseApiTestResult(
  raw: unknown,
  httpOk: boolean,
  httpStatus: number,
  elapsedMs: number
): ApiTestResult {
  const data = isRecord(raw) ? (raw as ApiTestPayload) : null;
  const model = readOptionalText(data?.model) ?? "Gemini";
  const latencyMs =
    data && typeof data.latencyMs === "number" && Number.isFinite(data.latencyMs)
      ? Math.max(0, Math.round(data.latencyMs))
      : elapsedMs;
  const message = readOptionalText(data?.message);
  const error = readOptionalText(data?.error);
  const reply = readOptionalText(data?.reply);

  if (httpOk && data && data.ok === true) {
    if (data.mode === "demo") {
      return { kind: "demo", message };
    }
    if (data.mode === "gemini") {
      const usage = data.usage && isRecord(data.usage) ? (data.usage as ApiTestUsage) : null;
      const totalTokens =
        usage && typeof usage.totalTokens === "number" && Number.isFinite(usage.totalTokens)
          ? usage.totalTokens
          : 0;
      return { kind: "gemini", model, latencyMs, totalTokens, reply };
    }
  }

  const payloadStatus =
    data &&
    (typeof data.status === "number" ||
      (typeof data.status === "string" && data.status.trim().length > 0))
      ? data.status
      : undefined;
  const status = payloadStatus ?? (!httpOk ? httpStatus : "HTTP");
  const errorMessage = error ?? message ?? (httpOk ? "Falha ao testar a API." : `HTTP ${httpStatus}`);

  return {
    kind: "error",
    status,
    model,
    latencyMs,
    message: errorMessage,
  };
}

export function ApiTestButton() {
  const [state, setState] = useState<ApiTestState>({ kind: "idle" });
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const closePopover = () => {
    setState((prev) => (prev.kind === "done" ? { ...prev, open: false } : prev));
  };

  const handleTest = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const startedAt = performance.now();
    setState({ kind: "loading" });

    try {
      const res = await fetch("/api/teste", {
        method: "POST",
        signal: controller.signal,
      });
      const data: unknown = await res.json().catch(() => null);
      if (controller.signal.aborted) return;

      const elapsedMs = Math.max(0, Math.round(performance.now() - startedAt));
      setState({
        kind: "done",
        open: true,
        result: parseApiTestResult(data, res.ok, res.status, elapsedMs),
      });
    } catch (err) {
      if (
        controller.signal.aborted ||
        (err instanceof DOMException && err.name === "AbortError") ||
        (err instanceof Error && err.name === "AbortError")
      ) {
        return;
      }

      const elapsedMs = Math.max(0, Math.round(performance.now() - startedAt));
      const message =
        err instanceof Error && err.message.trim().length > 0
          ? err.message
          : "Falha de rede ao testar a API.";
      setState({
        kind: "done",
        open: true,
        result: {
          kind: "error",
          status: "HTTP",
          model: "Gemini",
          latencyMs: elapsedMs,
          message,
        },
      });
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  };

  const isLoading = state.kind === "loading";
  const isOpen = state.kind === "done" && state.open;

  return (
    <div
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && isOpen) {
          closePopover();
        }
      }}
    >
      <button
        type="button"
        onClick={handleTest}
        aria-label="Testar conexão com a API Gemini"
        aria-expanded={isOpen}
        title="Testar conexão com a API"
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-2.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--surface-active)] hover:text-[var(--ink-primary)]"
      >
        {isLoading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Activity className="h-3.5 w-3.5" />
        )}
        <span>Teste</span>
      </button>

      {isOpen && (
        <div
          role="status"
          aria-live="polite"
          className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3 text-xs shadow-lg sm:w-80"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              {state.result.kind === "gemini" && (
                <>
                  <p className="font-medium text-emerald-700 dark:text-emerald-300">
                    API OK · {state.result.model} · {state.result.latencyMs}ms ·{" "}
                    {state.result.totalTokens} tokens
                  </p>
                  {state.result.reply && (
                    <p className="mt-1.5 break-words text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                      {state.result.reply}
                    </p>
                  )}
                </>
              )}

              {state.result.kind === "demo" && (
                <>
                  <p className="font-medium text-amber-700 dark:text-amber-300">
                    Modo Demo · 0 tokens
                  </p>
                  {state.result.message && (
                    <p className="mt-1.5 break-words text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                      {state.result.message}
                    </p>
                  )}
                </>
              )}

              {state.result.kind === "error" && (
                <>
                  <p className="font-medium text-rose-700 dark:text-rose-300">
                    Erro {state.result.status} · {state.result.model} · {state.result.latencyMs}ms
                  </p>
                  <p className="mt-1.5 break-words text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                    {state.result.message}
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={closePopover}
              aria-label="Fechar resultado do teste"
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] transition hover:bg-[var(--surface-active)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
