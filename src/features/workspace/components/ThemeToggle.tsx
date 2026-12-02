"use client";

import { Moon, Sun } from "lucide-react";
import { useThemeMode } from "@/features/workspace/theme";

export function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useThemeMode();
  const label = theme === "dark" ? "Alternar para modo claro" : "Alternar para modo escuro";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      disabled={!mounted}
      aria-label={label}
      title={label}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--ink-secondary)] transition hover:bg-[var(--surface-active)] hover:text-[var(--ink-primary)] disabled:opacity-60"
    >
      {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
    </button>
  );
}
