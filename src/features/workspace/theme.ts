import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";

export const THEME_STORAGE_KEY = "easyclasses:theme";

export type ThemeMode = "dark" | "light";

export function readStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function persistTheme(mode: ThemeMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    return;
  }
}

export function applyThemeToDocument(mode: ThemeMode): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.classList.toggle("light", mode === "light");
  root.style.colorScheme = mode;
}

export function toggleThemeMode(mode: ThemeMode): ThemeMode {
  return mode === "dark" ? "light" : "dark";
}

let activeTheme: ThemeMode | null = null;
const themeListeners = new Set<() => void>();

function subscribeTheme(listener: () => void): () => void {
  themeListeners.add(listener);
  return () => {
    themeListeners.delete(listener);
  };
}

function getThemeSnapshot(): ThemeMode {
  return activeTheme ?? readStoredTheme();
}

function getServerThemeSnapshot(): ThemeMode {
  return "dark";
}

function subscribeNothing(): () => void {
  return () => {};
}

export function useThemeMode(): {
  theme: ThemeMode;
  toggleTheme: () => void;
  mounted: boolean;
} {
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
  const mounted = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  );

  useLayoutEffect(() => {
    applyThemeToDocument(getThemeSnapshot());
  }, []);

  const toggleTheme = useCallback(() => {
    const next = toggleThemeMode(getThemeSnapshot());
    activeTheme = next;
    persistTheme(next);
    applyThemeToDocument(next);
    themeListeners.forEach((listener) => listener());
  }, []);

  return { theme, toggleTheme, mounted };
}
