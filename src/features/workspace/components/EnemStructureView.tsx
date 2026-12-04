"use client";

import { KeyboardEvent, ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, ChevronLeft, ChevronRight, Copy, Plus, Trash2 } from "lucide-react";
import {
  PALAVRA_CHAVE_CATEGORIAS,
  type ArgumentoEnem,
  type BlocoDesenvolvimento,
  type Conceito,
  type EnemPlanoRedacao,
  type PalavraChave,
  type PalavraChaveCategoria,
  type PropostaIntervencao,
  type Repertorio,
} from "@/domain/enem/types";
import { copyTextSafely } from "@/features/workspace/clipboard";
import { STRUCTURE_BLOCKS, type StructureBlockId } from "@/features/workspace/workspace-reducer";

interface EnemStructureViewProps {
  plano: EnemPlanoRedacao;
  focusedSection: StructureBlockId;
  isEditing: boolean;
  onChangePlano: (next: EnemPlanoRedacao) => void;
  onSelectSection: (section: StructureBlockId) => void;
}

interface BlockProps {
  plano: EnemPlanoRedacao;
  isEditing: boolean;
  onChangePlano: (next: EnemPlanoRedacao) => void;
}

interface Accent {
  text: string;
  soft: string;
  solid: string;
  ring: string;
}

const ACCENTS = {
  indigo: {
    text: "text-indigo-700 dark:text-indigo-300",
    soft: "border-indigo-200 bg-indigo-50/70 dark:border-indigo-500/30 dark:bg-indigo-950/25",
    solid: "bg-indigo-600 text-white dark:bg-indigo-400 dark:text-indigo-950",
    ring: "ring-indigo-500/50",
  },
  sky: {
    text: "text-sky-700 dark:text-sky-300",
    soft: "border-sky-200 bg-sky-50/70 dark:border-sky-500/30 dark:bg-sky-950/25",
    solid: "bg-sky-700 text-white dark:bg-sky-400 dark:text-sky-950",
    ring: "ring-sky-500/50",
  },
  emerald: {
    text: "text-emerald-700 dark:text-emerald-300",
    soft: "border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-950/25",
    solid: "bg-emerald-700 text-white dark:bg-emerald-400 dark:text-emerald-950",
    ring: "ring-emerald-500/50",
  },
  amber: {
    text: "text-amber-700 dark:text-amber-300",
    soft: "border-amber-200 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-950/25",
    solid: "bg-amber-700 text-white dark:bg-amber-400 dark:text-amber-950",
    ring: "ring-amber-500/50",
  },
  rose: {
    text: "text-rose-700 dark:text-rose-300",
    soft: "border-rose-200 bg-rose-50/70 dark:border-rose-500/30 dark:bg-rose-950/25",
    solid: "bg-rose-700 text-white dark:bg-rose-400 dark:text-rose-950",
    ring: "ring-rose-500/50",
  },
} satisfies Record<string, Accent>;

const BLOCK_META: Record<StructureBlockId, { label: string; accent: Accent }> = {
  "palavras-chave": { label: "Palavras-chave", accent: ACCENTS.indigo },
  introducao: { label: "Introdução", accent: ACCENTS.sky },
  d1: { label: "D1", accent: ACCENTS.emerald },
  d2: { label: "D2", accent: ACCENTS.amber },
  conclusao: { label: "Conclusão", accent: ACCENTS.rose },
};

const CATEGORY_STYLE: Record<
  PalavraChaveCategoria,
  { chip: string; chipActive: string; panel: string; label: string; dot: string }
> = {
  "Eixo Temático": {
    chip: "border-indigo-200 bg-indigo-50 text-indigo-800 hover:border-indigo-400 dark:border-indigo-500/30 dark:bg-indigo-950/30 dark:text-indigo-200 dark:hover:border-indigo-400/70",
    chipActive: "border-indigo-700 bg-indigo-700 text-white dark:border-indigo-400 dark:bg-indigo-400 dark:text-indigo-950",
    panel: "border-indigo-200 bg-indigo-50/60 dark:border-indigo-500/30 dark:bg-indigo-950/20",
    label: "text-indigo-700 dark:text-indigo-300",
    dot: "bg-indigo-500",
  },
  Causa: {
    chip: "border-amber-200 bg-amber-50 text-amber-900 hover:border-amber-400 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200 dark:hover:border-amber-400/70",
    chipActive: "border-amber-700 bg-amber-700 text-white dark:border-amber-400 dark:bg-amber-400 dark:text-amber-950",
    panel: "border-amber-200 bg-amber-50/60 dark:border-amber-500/30 dark:bg-amber-950/20",
    label: "text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  Consequência: {
    chip: "border-rose-200 bg-rose-50 text-rose-800 hover:border-rose-400 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-200 dark:hover:border-rose-400/70",
    chipActive: "border-rose-700 bg-rose-700 text-white dark:border-rose-400 dark:bg-rose-400 dark:text-rose-950",
    panel: "border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-950/20",
    label: "text-rose-700 dark:text-rose-300",
    dot: "bg-rose-500",
  },
  Ação: {
    chip: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200 dark:hover:border-emerald-400/70",
    chipActive: "border-emerald-700 bg-emerald-700 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-emerald-950",
    panel: "border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-950/20",
    label: "text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
};

type CategoryFilter = PalavraChaveCategoria | "Todas";

const CATEGORY_FILTERS: ReadonlyArray<CategoryFilter> = ["Todas", ...PALAVRA_CHAVE_CATEGORIAS];

const C5_FIELDS: ReadonlyArray<{
  key: keyof Pick<
    PropostaIntervencao,
    "agente" | "acao" | "meioModo" | "efeitoFinalidade" | "detalhamento"
  >;
  label: string;
}> = [
  { key: "agente", label: "1. Agente" },
  { key: "acao", label: "2. Ação" },
  { key: "meioModo", label: "3. Meio/Modo" },
  { key: "efeitoFinalidade", label: "4. Efeito/Finalidade" },
  { key: "detalhamento", label: "5. Detalhamento" },
];

const BODY_TEXT = "text-[15px] leading-[1.7] text-[var(--ink-primary)]";
const SECONDARY_TEXT = "text-[15px] leading-[1.7] text-[var(--ink-secondary)]";
const INPUT_BASE =
  "w-full rounded-xl border border-indigo-400/60 bg-[var(--surface-input)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";
const NESTED_CARD = "rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]";

function nextIndexForKey(key: string, current: number, length: number): number | null {
  if (length === 0) return null;
  if (key === "ArrowRight") return (current + 1) % length;
  if (key === "ArrowLeft") return (current - 1 + length) % length;
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  return null;
}

function replaceAt<T>(items: T[], index: number, next: T): T[] {
  return items.map((item, itemIdx) => (itemIdx === index ? next : item));
}

function CopyButton({ text, label = "Copiar" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyTextSafely(text);
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--surface-active)] hover:text-[var(--ink-primary)]"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
      {copied ? "Copiado" : label}
    </button>
  );
}

function EditableText({
  value,
  isEditing,
  onChange,
  className = "",
  rows = 3,
  ariaLabel,
  placeholder,
}: {
  value: string;
  isEditing: boolean;
  onChange: (next: string) => void;
  className?: string;
  rows?: number;
  ariaLabel: string;
  placeholder?: string;
}) {
  if (!isEditing) {
    return <p className={className}>{value}</p>;
  }
  return (
    <textarea
      aria-label={ariaLabel}
      value={value}
      rows={rows}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`mt-2 p-3 text-[15px] leading-[1.7] ${INPUT_BASE}`}
    />
  );
}

function EditableInput({
  value,
  onChange,
  ariaLabel,
  placeholder,
  inputRef,
  className = "mt-2 px-3 py-2 text-base font-semibold",
}: {
  value: string;
  onChange: (next: string) => void;
  ariaLabel: string;
  placeholder?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  className?: string;
}) {
  return (
    <input
      ref={inputRef}
      type="text"
      aria-label={ariaLabel}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${INPUT_BASE} ${className}`}
    />
  );
}

function FieldLabel({ children, className = "text-[var(--ink-secondary)]" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`block text-[11px] font-semibold uppercase tracking-wider ${className}`}>
      {children}
    </span>
  );
}

function BlockHeading({
  eyebrow,
  accent,
  children,
}: {
  eyebrow: string;
  accent: Accent;
  children: ReactNode;
}) {
  return (
    <header className="border-b border-[var(--border-hairline)] pb-5">
      <FieldLabel className={accent.text}>{eyebrow}</FieldLabel>
      {children}
    </header>
  );
}

function VerificationToggle({
  rep,
  onChange,
}: {
  rep: Repertorio;
  onChange: (next: Repertorio) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange({ ...rep, precisaVerificacao: !rep.precisaVerificacao })}
      title={rep.precisaVerificacao ? "Marcar fonte como verificada" : "Marcar fonte para verificação"}
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition ${
        rep.precisaVerificacao
          ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-300 dark:hover:bg-amber-950/50"
          : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
      }`}
    >
      {rep.precisaVerificacao ? <AlertTriangle className="h-3 w-3" /> : <Check className="h-3 w-3" />}
      {rep.precisaVerificacao ? "Verificar" : "Verificado"}
    </button>
  );
}

function RepertorioCard({
  rep,
  isEditing,
  onChange,
}: {
  rep: Repertorio;
  isEditing: boolean;
  onChange: (next: Repertorio) => void;
}) {
  return (
    <div className={`${NESTED_CARD} p-5`}>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-violet-700 dark:text-violet-300">{rep.tipo}</span>
        {!isEditing && <span className="text-[var(--ink-secondary)]">· {rep.autorOuFonte}</span>}
        {isEditing ? (
          <VerificationToggle rep={rep} onChange={onChange} />
        ) : (
          rep.precisaVerificacao && (
            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-3 w-3" />
              Verificar
            </span>
          )
        )}
      </div>

      {isEditing ? (
        <div className="mt-3 space-y-2">
          <EditableInput
            ariaLabel={`Título do repertório ${rep.titulo}`}
            value={rep.titulo}
            onChange={(titulo) => onChange({ ...rep, titulo })}
          />
          <EditableInput
            ariaLabel={`Autor ou fonte do repertório ${rep.titulo}`}
            value={rep.autorOuFonte}
            onChange={(autorOuFonte) => onChange({ ...rep, autorOuFonte })}
            className="px-3 py-2 text-sm"
          />
          <EditableText
            ariaLabel={`Resumo do repertório ${rep.titulo}`}
            value={rep.resumo}
            isEditing
            rows={3}
            onChange={(resumo) => onChange({ ...rep, resumo })}
          />
          <EditableText
            ariaLabel={`Conexão com o tema do repertório ${rep.titulo}`}
            value={rep.comoConectar}
            isEditing
            rows={3}
            onChange={(comoConectar) => onChange({ ...rep, comoConectar })}
          />
        </div>
      ) : (
        <>
          <h5 className="mt-2 text-base font-semibold text-[var(--ink-primary)]">{rep.titulo}</h5>
          <p className="mt-1.5 text-sm leading-[1.7] text-[var(--ink-secondary)]">{rep.resumo}</p>
          <div className="mt-3 border-t border-[var(--border-hairline)] pt-3">
            <FieldLabel>Como conectar</FieldLabel>
            <p className="mt-1 text-sm leading-[1.7] text-[var(--ink-primary)]">{rep.comoConectar}</p>
          </div>
        </>
      )}
    </div>
  );
}

function PalavrasChaveBlock({ plano, isEditing, onChangePlano }: BlockProps) {
  const [filter, setFilter] = useState<CategoryFilter>("Todas");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const termoInputRef = useRef<HTMLInputElement | null>(null);
  const shouldFocusTermoRef = useRef(false);
  const accent = BLOCK_META["palavras-chave"].accent;

  const entries = plano.palavrasChave.map((kw, idx) => ({ kw, idx }));
  const visible = filter === "Todas" ? entries : entries.filter((e) => e.kw.categoria === filter);
  const selected = visible.find((e) => e.idx === selectedIdx) ?? visible[0];
  const position = selected ? visible.indexOf(selected) : -1;

  const selectedSynonyms = selected ? (selected.kw.sinonimos ?? []) : [];
  const visibleSynonyms = selectedSynonyms.filter((s) => s.trim().length > 0);

  useEffect(() => {
    if (!shouldFocusTermoRef.current) return;
    if (isEditing) {
      termoInputRef.current?.focus();
    }
    shouldFocusTermoRef.current = false;
  }, [isEditing, plano.palavrasChave.length, selected?.idx]);

  const updateKeyword = (idx: number, patch: Partial<PalavraChave>) => {
    const current = plano.palavrasChave[idx];
    if (!current) return;
    onChangePlano({
      ...plano,
      palavrasChave: replaceAt(plano.palavrasChave, idx, { ...current, ...patch }),
    });
  };

  const updateSynonym = (idx: number, synIdx: number, value: string) => {
    const current = plano.palavrasChave[idx];
    if (!current) return;
    const base = current.sinonimos ?? [];
    const next = [0, 1, 2].map((i) => (i === synIdx ? value : (base[i] ?? "")));
    updateKeyword(idx, {
      sinonimos: next.every((s) => s.trim() === "") ? [] : next,
    });
  };

  const addKeyword = () => {
    const categoria: PalavraChaveCategoria = filter === "Todas" ? "Eixo Temático" : filter;
    const nextIdx = plano.palavrasChave.length;
    onChangePlano({
      ...plano,
      palavrasChave: [...plano.palavrasChave, { termo: "", categoria, sinonimos: [], comoUsar: "" }],
    });
    setSelectedIdx(nextIdx);
    shouldFocusTermoRef.current = true;
  };

  const removeKeyword = (idx: number) => {
    const nextKeywords = plano.palavrasChave.filter((_, i) => i !== idx);
    onChangePlano({ ...plano, palavrasChave: nextKeywords });
    setSelectedIdx((prev) =>
      nextKeywords.length === 0 ? 0 : prev > idx ? prev - 1 : Math.min(prev, nextKeywords.length - 1)
    );
  };

  const updateConcept = (idx: number, patch: Partial<Conceito>) => {
    const current = plano.conceitos[idx];
    if (!current) return;
    onChangePlano({ ...plano, conceitos: replaceAt(plano.conceitos, idx, { ...current, ...patch }) });
  };

  const stepKeyword = (delta: number) => {
    if (visible.length === 0) return;
    const target = visible[(position + delta + visible.length) % visible.length];
    if (target) setSelectedIdx(target.idx);
  };

  return (
    <>
      <BlockHeading eyebrow="Bloco 1 · Repertório lexical" accent={accent}>
        <h3 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
          Palavras-chave e Conceitos
        </h3>
      </BlockHeading>

      <div className="grid gap-3 md:grid-cols-[minmax(240px,1fr)_minmax(0,2.4fr)]">
        <div className={`rounded-2xl border p-4 sm:p-5 ${accent.soft}`}>
          <FieldLabel className={accent.text}>Eixo temático</FieldLabel>
          <EditableText
            value={plano.eixoTematico}
            isEditing={isEditing}
            rows={2}
            onChange={(eixoTematico) => onChangePlano({ ...plano, eixoTematico })}
            className={`mt-1.5 ${BODY_TEXT} font-medium`}
            ariaLabel="Eixo temático"
          />
        </div>
        <div className={`${NESTED_CARD} p-4 sm:p-5`}>
          <FieldLabel>Recorte temático</FieldLabel>
          <EditableText
            value={plano.recorteTematico}
            isEditing={isEditing}
            rows={2}
            onChange={(recorteTematico) => onChangePlano({ ...plano, recorteTematico })}
            className={`mt-1.5 ${BODY_TEXT}`}
            ariaLabel="Recorte temático"
          />
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FieldLabel>Palavras-chave ({plano.palavrasChave.length})</FieldLabel>
          <div role="group" aria-label="Filtrar por categoria" className="flex flex-wrap gap-1.5">
            {CATEGORY_FILTERS.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "border-transparent bg-[var(--ink-primary)] text-[var(--surface-canvas)]"
                      : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {cat !== "Todas" && <span className={`h-1.5 w-1.5 rounded-full ${CATEGORY_STYLE[cat].dot}`} />}
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {visible.map(({ kw, idx }) => {
            const active = selected?.idx === idx;
            const style = CATEGORY_STYLE[kw.categoria];
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedIdx(idx)}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  active ? style.chipActive : style.chip
                }`}
              >
                {kw.termo.trim() ? kw.termo : "Sem termo"}
              </button>
            );
          })}
          {isEditing && (
            <button
              type="button"
              onClick={addKeyword}
              aria-label="Adicionar palavra-chave"
              title="Adicionar palavra-chave"
              className="inline-flex items-center justify-center rounded-full border border-dashed border-indigo-400/70 bg-indigo-50/50 px-3 py-1.5 text-sm font-medium text-indigo-700 transition hover:border-indigo-500 hover:bg-indigo-100/70 dark:border-indigo-400/50 dark:bg-indigo-950/30 dark:text-indigo-200 dark:hover:border-indigo-400 dark:hover:bg-indigo-950/60"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>

        {selected ? (
          <div
            aria-live="polite"
            className={`rounded-2xl border p-5 sm:p-6 ${CATEGORY_STYLE[selected.kw.categoria].panel}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <FieldLabel className={CATEGORY_STYLE[selected.kw.categoria].label}>
                {selected.kw.categoria}
              </FieldLabel>
              <div className="flex items-center gap-1">
                <span className="mr-1 text-xs tabular-nums text-[var(--ink-secondary)]">
                  {position + 1} / {visible.length}
                </span>
                <button
                  type="button"
                  onClick={() => stepKeyword(-1)}
                  aria-label="Palavra-chave anterior"
                  className="rounded-lg p-1.5 text-[var(--ink-secondary)] transition hover:bg-[var(--surface-active)] hover:text-[var(--ink-primary)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepKeyword(1)}
                  aria-label="Próxima palavra-chave"
                  className="rounded-lg p-1.5 text-[var(--ink-secondary)] transition hover:bg-[var(--surface-active)] hover:text-[var(--ink-primary)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <CopyButton text={selected.kw.comoUsar || selected.kw.termo} />
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => removeKeyword(selected.idx)}
                    aria-label="Remover palavra-chave"
                    title="Remover palavra-chave"
                    className="rounded-lg p-1.5 text-[var(--ink-secondary)] transition hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {isEditing ? (
              <div className="mt-3 space-y-2">
                <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_200px]">
                  <EditableInput
                    inputRef={termoInputRef}
                    ariaLabel={`Termo da palavra-chave ${selected.idx + 1}`}
                    placeholder="Digite a palavra-chave..."
                    value={selected.kw.termo}
                    onChange={(termo) => updateKeyword(selected.idx, { termo })}
                    className="px-3 py-2 text-base font-semibold"
                  />
                  <select
                    aria-label={`Categoria da palavra-chave ${selected.idx + 1}`}
                    value={selected.kw.categoria}
                    onChange={(e) => {
                      const categoria = PALAVRA_CHAVE_CATEGORIAS.find((c) => c === e.target.value);
                      if (categoria) updateKeyword(selected.idx, { categoria });
                    }}
                    className={`px-3 py-2 text-sm ${INPUT_BASE}`}
                  >
                    {PALAVRA_CHAVE_CATEGORIAS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5 pt-1">
                  <FieldLabel>Sinônimos</FieldLabel>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {[0, 1, 2].map((synIdx) => (
                      <EditableInput
                        key={synIdx}
                        ariaLabel={`Sinônimo ${synIdx + 1} da palavra-chave ${selected.idx + 1}`}
                        placeholder={`Sinônimo ${synIdx + 1}`}
                        value={selectedSynonyms[synIdx] ?? ""}
                        onChange={(value) => updateSynonym(selected.idx, synIdx, value)}
                        className="px-3 py-2 text-sm"
                      />
                    ))}
                  </div>
                </div>
                <EditableText
                  ariaLabel={`Como usar a palavra-chave ${selected.idx + 1}`}
                  placeholder="Como usar esta palavra-chave na redação (opcional)..."
                  value={selected.kw.comoUsar}
                  isEditing
                  rows={3}
                  onChange={(comoUsar) => updateKeyword(selected.idx, { comoUsar })}
                />
              </div>
            ) : (
              <>
                <h4 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
                  {selected.kw.termo.trim() ? selected.kw.termo : "Sem termo"}
                </h4>
                {visibleSynonyms.length > 0 && (
                  <div className="mt-4">
                    <FieldLabel className="text-[var(--ink-secondary)]">Sinônimos</FieldLabel>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {visibleSynonyms.map((sinonimo, synIdx) => (
                        <span
                          key={synIdx}
                          className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1 text-sm font-medium text-[var(--ink-primary)]"
                        >
                          {sinonimo}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {selected.kw.comoUsar.trim() && (
                  <>
                    <FieldLabel className="mt-4 text-[var(--ink-secondary)]">Como usar</FieldLabel>
                    <p className={`mt-1 ${BODY_TEXT}`}>{selected.kw.comoUsar}</p>
                  </>
                )}
              </>
            )}
          </div>
        ) : (
          <p className={SECONDARY_TEXT}>Nenhuma palavra-chave nesta categoria.</p>
        )}
      </section>

      <section className="space-y-4 border-t border-[var(--border-hairline)] pt-6">
        <FieldLabel>Conceitos ({plano.conceitos.length})</FieldLabel>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plano.conceitos.map((conceito, idx) => (
            <article key={idx} className={`${NESTED_CARD} flex flex-col p-5`}>
              {isEditing ? (
                <div className="space-y-2">
                  <EditableInput
                    ariaLabel={`Nome do conceito ${idx + 1}`}
                    value={conceito.nome}
                    onChange={(nome) => updateConcept(idx, { nome })}
                    className="px-3 py-2 text-base font-semibold"
                  />
                  <EditableInput
                    ariaLabel={`Área do conceito ${idx + 1}`}
                    value={conceito.area}
                    onChange={(area) => updateConcept(idx, { area })}
                    className="px-3 py-2 text-sm"
                  />
                  <EditableText
                    ariaLabel={`Definição do conceito ${idx + 1}`}
                    value={conceito.definicao}
                    isEditing
                    rows={3}
                    onChange={(definicao) => updateConcept(idx, { definicao })}
                  />
                  <EditableText
                    ariaLabel={`Aplicação no tema do conceito ${idx + 1}`}
                    value={conceito.aplicacaoNoTema}
                    isEditing
                    rows={3}
                    onChange={(aplicacaoNoTema) => updateConcept(idx, { aplicacaoNoTema })}
                  />
                </div>
              ) : (
                <>
                  <FieldLabel className="text-violet-700 dark:text-violet-300">{conceito.area}</FieldLabel>
                  <h4 className="mt-1.5 text-base font-semibold text-[var(--ink-primary)]">{conceito.nome}</h4>
                  <p className={`mt-2 ${SECONDARY_TEXT}`}>{conceito.definicao}</p>
                  <div className="mt-4 border-t border-[var(--border-hairline)] pt-3">
                    <FieldLabel>Aplicação no tema</FieldLabel>
                    <p className={`mt-1 ${BODY_TEXT}`}>{conceito.aplicacaoNoTema}</p>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function IntroducaoBlock({ plano, isEditing, onChangePlano }: BlockProps) {
  const { introducao } = plano.estruturaEnem;
  const accent = BLOCK_META.introducao.accent;

  const updateIntroducao = (patch: Partial<typeof introducao>) =>
    onChangePlano({
      ...plano,
      estruturaEnem: { ...plano.estruturaEnem, introducao: { ...introducao, ...patch } },
    });

  const steps: ReadonlyArray<{
    key: "contextualizacao" | "problemaCentral";
    number: string;
    label: string;
  }> = [
    { key: "contextualizacao", number: "01", label: "Contextualização" },
    { key: "problemaCentral", number: "02", label: "Problema central" },
  ];

  return (
    <>
      <BlockHeading eyebrow="Bloco 2 · Introdução" accent={accent}>
        <h3 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
          Contextualização, problema e tese
        </h3>
      </BlockHeading>

      <ol className="space-y-6">
        {steps.map((step) => (
          <li key={step.key} className="flex gap-4">
            <span className={`mt-0.5 font-mono text-sm font-semibold ${accent.text}`}>{step.number}</span>
            <div className="min-w-0 flex-1">
              <FieldLabel>{step.label}</FieldLabel>
              <EditableText
                value={introducao[step.key]}
                isEditing={isEditing}
                onChange={(value) => updateIntroducao({ [step.key]: value })}
                className={`mt-1.5 ${BODY_TEXT}`}
                ariaLabel={`${step.label} da introdução`}
              />
            </div>
          </li>
        ))}

        <li className="flex gap-4">
          <span className={`mt-5 font-mono text-sm font-semibold ${accent.text}`}>03</span>
          <div className={`min-w-0 flex-1 rounded-2xl border p-5 sm:p-6 ${accent.soft}`}>
            <div className="flex items-center justify-between gap-2">
              <FieldLabel className={accent.text}>Tese sugerida</FieldLabel>
              <CopyButton text={introducao.teseSugerida} label="Copiar tese" />
            </div>
            <EditableText
              value={introducao.teseSugerida}
              isEditing={isEditing}
              onChange={(teseSugerida) => updateIntroducao({ teseSugerida })}
              className="mt-2 text-base font-medium leading-[1.7] text-[var(--ink-primary)] sm:text-[17px]"
              ariaLabel="Tese sugerida"
            />
          </div>
        </li>
      </ol>

      <section className="space-y-3 border-t border-[var(--border-hairline)] pt-6">
        <FieldLabel>Repertório de abertura</FieldLabel>
        <RepertorioCard
          rep={introducao.repertorioAbertura}
          isEditing={isEditing}
          onChange={(repertorioAbertura) => updateIntroducao({ repertorioAbertura })}
        />
      </section>
    </>
  );
}

function ArgumentoCard({
  arg,
  index,
  badge,
  accent,
  isEditing,
  onChange,
}: {
  arg: ArgumentoEnem;
  index: number;
  badge: string;
  accent: Accent;
  isEditing: boolean;
  onChange: (next: ArgumentoEnem) => void;
}) {
  const update = (patch: Partial<ArgumentoEnem>) => onChange({ ...arg, ...patch });
  const ref = `argumento ${index + 1} de ${badge}`;

  return (
    <article className={`${NESTED_CARD} p-5 sm:p-6`}>
      <span className={`font-mono text-xs font-semibold ${accent.text}`}>Argumento {index + 1}</span>
      {isEditing ? (
        <EditableInput ariaLabel={`Título do ${ref}`} value={arg.titulo} onChange={(titulo) => update({ titulo })} />
      ) : (
        <h4 className="mt-1.5 text-lg font-semibold tracking-tight text-[var(--ink-primary)]">{arg.titulo}</h4>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border-l-4 border-amber-500 bg-[var(--surface-card)] p-4">
          <FieldLabel className="text-amber-700 dark:text-amber-300">Causa</FieldLabel>
          <EditableText
            value={arg.causa}
            isEditing={isEditing}
            onChange={(causa) => update({ causa })}
            className={`mt-1.5 ${BODY_TEXT}`}
            ariaLabel={`Causa do ${ref}`}
          />
        </div>
        <div className="rounded-xl border-l-4 border-rose-500 bg-[var(--surface-card)] p-4">
          <FieldLabel className="text-rose-700 dark:text-rose-300">Consequência</FieldLabel>
          <EditableText
            value={arg.consequencia}
            isEditing={isEditing}
            onChange={(consequencia) => update({ consequencia })}
            className={`mt-1.5 ${BODY_TEXT}`}
            ariaLabel={`Consequência do ${ref}`}
          />
        </div>
      </div>

      <div className={`mt-4 rounded-xl border p-4 sm:p-5 ${accent.soft}`}>
        <div className="flex items-center justify-between gap-2">
          <FieldLabel className={accent.text}>Desenvolvimento sugerido</FieldLabel>
          <CopyButton text={arg.desenvolvimentoSugerido} />
        </div>
        <EditableText
          value={arg.desenvolvimentoSugerido}
          isEditing={isEditing}
          rows={5}
          onChange={(desenvolvimentoSugerido) => update({ desenvolvimentoSugerido })}
          className={`mt-1.5 ${BODY_TEXT}`}
          ariaLabel={`Desenvolvimento sugerido do ${ref}`}
        />
      </div>
    </article>
  );
}

function DesenvolvimentoBlock({
  plano,
  isEditing,
  onChangePlano,
  blockId,
}: BlockProps & { blockId: "d1" | "d2" }) {
  const bloco = plano.estruturaEnem[blockId];
  const accent = BLOCK_META[blockId].accent;
  const badge = blockId === "d1" ? "Desenvolvimento 1 (D1)" : "Desenvolvimento 2 (D2)";
  const eyebrow = blockId === "d1" ? "Bloco 3 · Desenvolvimento 1" : "Bloco 4 · Desenvolvimento 2";

  const updateBloco = (patch: Partial<BlocoDesenvolvimento>) =>
    onChangePlano({
      ...plano,
      estruturaEnem: { ...plano.estruturaEnem, [blockId]: { ...bloco, ...patch } },
    });

  return (
    <>
      <BlockHeading eyebrow={eyebrow} accent={accent}>
        {isEditing ? (
          <EditableInput
            ariaLabel={`Título de ${badge}`}
            value={bloco.titulo}
            onChange={(titulo) => updateBloco({ titulo })}
            className="mt-2 px-3 py-2 text-lg font-semibold"
          />
        ) : (
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
            {bloco.titulo}
          </h3>
        )}
        <EditableText
          value={bloco.ideiaCentral}
          isEditing={isEditing}
          onChange={(ideiaCentral) => updateBloco({ ideiaCentral })}
          className={`mt-2 ${SECONDARY_TEXT}`}
          rows={2}
          ariaLabel={`Ideia central de ${badge}`}
        />
      </BlockHeading>

      <section className="space-y-4">
        <FieldLabel>Argumentos</FieldLabel>
        {bloco.argumentos.map((arg, idx) => (
          <ArgumentoCard
            key={idx}
            arg={arg}
            index={idx}
            badge={badge}
            accent={accent}
            isEditing={isEditing}
            onChange={(next) => updateBloco({ argumentos: replaceAt(bloco.argumentos, idx, next) })}
          />
        ))}
      </section>

      {bloco.repertorios.length > 0 && (
        <section className="space-y-3 border-t border-[var(--border-hairline)] pt-6">
          <FieldLabel>Repertórios</FieldLabel>
          <div className="grid gap-4 md:grid-cols-2">
            {bloco.repertorios.map((rep, idx) => (
              <RepertorioCard
                key={idx}
                rep={rep}
                isEditing={isEditing}
                onChange={(next) => updateBloco({ repertorios: replaceAt(bloco.repertorios, idx, next) })}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function ConclusaoBlock({ plano, isEditing, onChangePlano }: BlockProps) {
  const { conclusao } = plano.estruturaEnem;
  const accent = BLOCK_META.conclusao.accent;
  const [activeProposal, setActiveProposal] = useState(0);
  const [highlighted, setHighlighted] = useState<(typeof C5_FIELDS)[number]["key"] | null>(null);
  const proposalTabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const propostas = conclusao.propostasIntervencao;
  const proposalIdx = activeProposal < propostas.length ? activeProposal : 0;
  const proposta = propostas[proposalIdx];

  const updateConclusao = (patch: Partial<typeof conclusao>) =>
    onChangePlano({
      ...plano,
      estruturaEnem: { ...plano.estruturaEnem, conclusao: { ...conclusao, ...patch } },
    });

  const updateProposta = (patch: Partial<PropostaIntervencao>) => {
    if (!proposta) return;
    updateConclusao({ propostasIntervencao: replaceAt(propostas, proposalIdx, { ...proposta, ...patch }) });
  };

  const selectProposal = (idx: number) => {
    setActiveProposal(idx);
    setHighlighted(null);
  };

  const handleProposalKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = nextIndexForKey(e.key, proposalIdx, propostas.length);
    if (next === null) return;
    e.preventDefault();
    selectProposal(next);
    proposalTabRefs.current[next]?.focus();
  };

  return (
    <>
      <BlockHeading eyebrow="Bloco 5 · Conclusão (C5)" accent={accent}>
        <h3 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
          Proposta de intervenção
        </h3>
      </BlockHeading>

      <div className={`${NESTED_CARD} p-5 sm:p-6`}>
        <FieldLabel>Retomada da tese</FieldLabel>
        <EditableText
          value={conclusao.retomadaTese}
          isEditing={isEditing}
          onChange={(retomadaTese) => updateConclusao({ retomadaTese })}
          className={`mt-1.5 ${BODY_TEXT}`}
          rows={3}
          ariaLabel="Retomada da tese"
        />
      </div>

      {proposta && (
        <section className="space-y-4">
          {propostas.length > 1 && (
            <div
              role="tablist"
              aria-label="Propostas de intervenção"
              onKeyDown={handleProposalKeyDown}
              className="inline-flex flex-wrap gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-1"
            >
              {propostas.map((_, idx) => {
                const active = idx === proposalIdx;
                return (
                  <button
                    key={idx}
                    ref={(el) => {
                      proposalTabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    tabIndex={active ? 0 : -1}
                    onClick={() => selectProposal(idx)}
                    className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                      active
                        ? `${accent.solid} shadow-sm`
                        : "text-[var(--ink-secondary)] hover:bg-[var(--surface-active)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    Proposta {idx + 1}
                  </button>
                );
              })}
            </div>
          )}

          {isEditing ? (
            <EditableInput
              ariaLabel={`Título da proposta ${proposalIdx + 1}`}
              value={proposta.titulo}
              onChange={(titulo) => updateProposta({ titulo })}
              className="px-3 py-2 text-base font-semibold"
            />
          ) : (
            <h4 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">{proposta.titulo}</h4>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {C5_FIELDS.map((field) => {
              const active = highlighted === field.key;
              if (isEditing) {
                return (
                  <div key={field.key} className={`${NESTED_CARD} p-4`}>
                    <FieldLabel className={accent.text}>{field.label}</FieldLabel>
                    <EditableText
                      value={proposta[field.key]}
                      isEditing
                      onChange={(value) => updateProposta({ [field.key]: value })}
                      ariaLabel={`${field.label} da proposta ${proposalIdx + 1}`}
                    />
                  </div>
                );
              }
              return (
                <button
                  key={field.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setHighlighted(active ? null : field.key)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    active
                      ? `${accent.soft} ring-2 ${accent.ring}`
                      : "border-[var(--border-hairline)] bg-[var(--surface-elevated)] hover:border-[var(--border-subtle)]"
                  } ${highlighted && !active ? "opacity-60" : ""}`}
                >
                  <FieldLabel className={accent.text}>{field.label}</FieldLabel>
                  <p className={`mt-1.5 ${BODY_TEXT}`}>{proposta[field.key]}</p>
                </button>
              );
            })}
          </div>

          <div className={`rounded-2xl border p-5 sm:p-6 ${accent.soft}`}>
            <div className="flex items-center justify-between gap-2">
              <FieldLabel className={accent.text}>Parágrafo modelo</FieldLabel>
              <CopyButton text={proposta.paragrafoModelo} />
            </div>
            <EditableText
              value={proposta.paragrafoModelo}
              isEditing={isEditing}
              rows={5}
              onChange={(paragrafoModelo) => updateProposta({ paragrafoModelo })}
              className={`mt-1.5 ${BODY_TEXT}`}
              ariaLabel={`Parágrafo modelo da proposta ${proposalIdx + 1}`}
            />
          </div>
        </section>
      )}

      <div className={`${NESTED_CARD} p-5 sm:p-6`}>
        <FieldLabel className="text-emerald-700 dark:text-emerald-300">Frase de fechamento</FieldLabel>
        <EditableText
          value={conclusao.fraseFechamento}
          isEditing={isEditing}
          onChange={(fraseFechamento) => updateConclusao({ fraseFechamento })}
          className={`mt-1.5 ${BODY_TEXT}`}
          rows={2}
          ariaLabel="Frase de fechamento"
        />
      </div>
    </>
  );
}

export function EnemStructureView({
  plano,
  focusedSection,
  isEditing,
  onChangePlano,
  onSelectSection,
}: EnemStructureViewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<StructureBlockId, HTMLButtonElement | null>>>({});

  const activeIndex = STRUCTURE_BLOCKS.indexOf(focusedSection);
  const previous = activeIndex > 0 ? STRUCTURE_BLOCKS[activeIndex - 1] : undefined;
  const next = activeIndex < STRUCTURE_BLOCKS.length - 1 ? STRUCTURE_BLOCKS[activeIndex + 1] : undefined;

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    const root = rootRef.current;
    if (root && root.getBoundingClientRect().top < 0) {
      root.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [focusedSection]);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const nextIndex = nextIndexForKey(e.key, activeIndex, STRUCTURE_BLOCKS.length);
    if (nextIndex === null) return;
    const target = STRUCTURE_BLOCKS[nextIndex];
    if (!target) return;
    e.preventDefault();
    onSelectSection(target);
    tabRefs.current[target]?.focus();
  };

  const blockProps: BlockProps = { plano, isEditing, onChangePlano };

  return (
    <div ref={rootRef} className="flex flex-1 flex-col lg:min-h-0">
      <div className="sticky top-0 z-20 border-b border-[var(--border-hairline)] bg-[var(--surface-panel)]/95 px-3 py-2 backdrop-blur sm:px-5 lg:static">
        <div
          role="tablist"
          aria-label="Blocos do modelo ENEM"
          onKeyDown={handleTabKeyDown}
          className="studio-scroll flex w-full gap-1 overflow-x-auto md:grid md:grid-cols-5"
        >
          {STRUCTURE_BLOCKS.map((id, idx) => {
            const meta = BLOCK_META[id];
            const active = id === focusedSection;
            return (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[id] = el;
                }}
                id={`bloco-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="bloco-painel"
                tabIndex={active ? 0 : -1}
                onClick={() => onSelectSection(id)}
                className={`inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                  active
                    ? "bg-[var(--surface-active)] text-[var(--ink-primary)] shadow-sm"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-semibold ${
                    active ? meta.accent.solid : "bg-[var(--surface-elevated)] text-[var(--ink-secondary)]"
                  }`}
                >
                  {idx + 1}
                </span>
                {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={contentRef}
        className="studio-scroll flex-1 bg-[var(--surface-canvas)] px-3 py-4 sm:px-5 sm:py-5 lg:min-h-0 lg:overflow-y-auto"
      >
        <div className="w-full space-y-5">
          <article
            id="bloco-painel"
            role="tabpanel"
            aria-labelledby={`bloco-tab-${focusedSection}`}
            className="space-y-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-5 shadow-sm sm:p-7"
          >
            {focusedSection === "palavras-chave" && <PalavrasChaveBlock {...blockProps} />}
            {focusedSection === "introducao" && <IntroducaoBlock {...blockProps} />}
            {focusedSection === "d1" && <DesenvolvimentoBlock key="d1" blockId="d1" {...blockProps} />}
            {focusedSection === "d2" && <DesenvolvimentoBlock key="d2" blockId="d2" {...blockProps} />}
            {focusedSection === "conclusao" && <ConclusaoBlock {...blockProps} />}
          </article>

          <nav aria-label="Navegação entre blocos" className="flex items-stretch justify-between gap-3">
            {previous ? (
              <button
                type="button"
                onClick={() => onSelectSection(previous)}
                className="flex min-w-0 flex-col items-start rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2.5 text-left transition hover:border-[var(--ink-muted)]"
              >
                <span className="text-xs text-[var(--ink-secondary)]">← Anterior</span>
                <span className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                  {BLOCK_META[previous].label}
                </span>
              </button>
            ) : (
              <span />
            )}
            {next && (
              <button
                type="button"
                onClick={() => onSelectSection(next)}
                className="flex min-w-0 flex-col items-end rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2.5 text-right transition hover:border-[var(--ink-muted)]"
              >
                <span className="text-xs text-[var(--ink-secondary)]">Próximo →</span>
                <span className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                  {BLOCK_META[next].label}
                </span>
              </button>
            )}
          </nav>
        </div>
      </div>
    </div>
  );
}
