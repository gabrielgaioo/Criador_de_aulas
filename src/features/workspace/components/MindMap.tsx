"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { EnemSectionId, MindMapCor, MindMapNode } from "@/domain/enem/types";

interface MindMapProps {
  root: MindMapNode;
  onJumpToSection?: (section: EnemSectionId) => void;
}

interface RadialItem {
  id: string;
  groupLabel: string;
  label: string;
  sublabel?: string;
  cor: MindMapCor;
  section: EnemSectionId | null;
}

const SLOTS_8: ReadonlyArray<{ x: number; y: number }> = [
  { x: 18, y: 17 },
  { x: 50, y: 11 },
  { x: 82, y: 17 },
  { x: 86, y: 50 },
  { x: 82, y: 83 },
  { x: 50, y: 89 },
  { x: 18, y: 83 },
  { x: 14, y: 50 },
];

const SLOTS_4: ReadonlyArray<{ x: number; y: number }> = [
  { x: 20, y: 22 },
  { x: 80, y: 22 },
  { x: 80, y: 78 },
  { x: 20, y: 78 },
];

const ACCENT: Record<
  MindMapCor,
  { border: string; activeBorder: string; tag: string; stroke: string }
> = {
  indigo: {
    border: "border-[var(--border-subtle)] hover:border-indigo-400/70",
    activeBorder: "border-indigo-400 ring-2 ring-indigo-500/20",
    tag: "text-indigo-700 dark:text-indigo-300",
    stroke: "#818cf8",
  },
  sky: {
    border: "border-[var(--border-subtle)] hover:border-sky-400/70",
    activeBorder: "border-sky-400 ring-2 ring-sky-500/20",
    tag: "text-sky-700 dark:text-sky-300",
    stroke: "#38bdf8",
  },
  emerald: {
    border: "border-[var(--border-subtle)] hover:border-emerald-400/70",
    activeBorder: "border-emerald-400 ring-2 ring-emerald-500/20",
    tag: "text-emerald-700 dark:text-emerald-300",
    stroke: "#34d399",
  },
  amber: {
    border: "border-[var(--border-subtle)] hover:border-amber-400/70",
    activeBorder: "border-amber-400 ring-2 ring-amber-500/20",
    tag: "text-amber-700 dark:text-amber-300",
    stroke: "#fbbf24",
  },
  rose: {
    border: "border-[var(--border-subtle)] hover:border-rose-400/70",
    activeBorder: "border-rose-400 ring-2 ring-rose-500/20",
    tag: "text-rose-700 dark:text-rose-300",
    stroke: "#fb7185",
  },
  violet: {
    border: "border-[var(--border-subtle)] hover:border-violet-400/70",
    activeBorder: "border-violet-400 ring-2 ring-violet-500/20",
    tag: "text-violet-700 dark:text-violet-300",
    stroke: "#a78bfa",
  },
};

function inferSectionFromBranchId(id: string): EnemSectionId | null {
  const lower = id.toLowerCase();
  if (lower.startsWith("intro")) return "introducao";
  if (lower.startsWith("d1")) return "d1";
  if (lower.startsWith("d2")) return "d2";
  if (lower.startsWith("conc")) return "conclusao";
  return null;
}

function buildRadialItems(root: MindMapNode): RadialItem[] {
  const branches = root.children ?? [];
  const expanded: RadialItem[] = [];

  for (const branch of branches) {
    const cor = branch.cor ?? "indigo";
    const section = inferSectionFromBranchId(branch.id);
    const children = branch.children ?? [];

    if (children.length > 0) {
      for (const child of children.slice(0, 2)) {
        expanded.push({
          id: child.id,
          groupLabel: branch.label,
          label: child.label,
          sublabel: child.sublabel,
          cor,
          section,
        });
      }
    } else {
      expanded.push({
        id: branch.id,
        groupLabel: branch.sublabel ?? "ENEM",
        label: branch.label,
        sublabel: branch.sublabel,
        cor,
        section,
      });
    }
  }

  return expanded.slice(0, 8);
}

export function MindMap({ root, onJumpToSection }: MindMapProps) {
  const items = buildRadialItems(root);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = items.find((item) => item.id === selectedId) ?? null;

  const slots = items.length <= 4 ? SLOTS_4 : SLOTS_8;

  return (
    <div className="space-y-4">
      <div className="relative hidden aspect-[16/10] min-h-[500px] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-input)] md:block">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {items.map((item, idx) => {
            const slot = slots[idx];
            if (!slot) return null;
            const isSelected = selected?.id === item.id;
            const accent = ACCENT[item.cor];
            return (
              <line
                key={item.id}
                x1={50}
                y1={50}
                x2={slot.x}
                y2={slot.y}
                stroke={isSelected ? accent.stroke : "#323949"}
                strokeWidth={isSelected ? "0.65" : "0.45"}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>

        <div
          style={{ left: "50%", top: "50%" }}
          className="absolute z-20 flex h-44 w-44 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-[var(--ink-muted)] bg-[var(--surface-card)] p-5 text-center shadow-[0_0_40px_rgba(0,0,0,0.55)]"
        >
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--ink-secondary)]">
            Tema Central
          </span>
          <h3 className="mt-1.5 line-clamp-4 text-xs font-bold leading-snug text-[var(--ink-primary)]">
            {root.label}
          </h3>
        </div>

        {items.map((item, idx) => {
          const slot = slots[idx];
          if (!slot) return null;
          const accent = ACCENT[item.cor];
          const isSelected = selected?.id === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(isSelected ? null : item.id)}
              style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
              className={`absolute z-10 w-[23%] max-w-[215px] -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-[var(--surface-elevated)] px-3.5 py-2.5 text-left shadow-md transition ${
                isSelected ? accent.activeBorder : accent.border
              }`}
            >
              <span className={`block text-[10px] font-semibold uppercase tracking-wider ${accent.tag}`}>
                {item.groupLabel}
              </span>
              <p className="mt-1 line-clamp-2 text-xs font-semibold leading-snug text-[var(--ink-primary)]">
                {item.label}
              </p>
              {item.sublabel && (
                <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--ink-secondary)]">
                  {item.sublabel}
                </p>
              )}
            </button>
          );
        })}
      </div>

      <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-input)] p-4 md:hidden">
        <div className="mx-auto flex h-32 w-32 flex-col items-center justify-center rounded-full border-2 border-[var(--ink-muted)] bg-[var(--surface-card)] p-4 text-center">
          <span className="text-[9px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
            Tema Central
          </span>
          <h3 className="mt-1 line-clamp-3 text-xs font-bold text-[var(--ink-primary)]">{root.label}</h3>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {items.map((item) => {
            const accent = ACCENT[item.cor];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`rounded-xl border bg-[var(--surface-elevated)] p-3 text-left ${accent.border}`}
              >
                <span className={`text-[10px] font-semibold uppercase tracking-wider ${accent.tag}`}>
                  {item.groupLabel}
                </span>
                <p className="mt-1 text-xs font-semibold text-[var(--ink-primary)]">{item.label}</p>
                {item.sublabel && (
                  <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">{item.sublabel}</p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {selected && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3">
          <div>
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${ACCENT[selected.cor].tag}`}>
              {selected.groupLabel}
            </span>
            <p className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">{selected.label}</p>
            {selected.sublabel && (
              <p className="text-xs text-[var(--ink-secondary)]">{selected.sublabel}</p>
            )}
          </div>
          {selected.section && onJumpToSection && (
            <button
              type="button"
              onClick={() => onJumpToSection(selected.section!)}
              className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:opacity-90"
            >
              Ver seção
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
