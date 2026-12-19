"use client";

import * as React from "react";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setTheme: (nextTheme: ThemeMode) => void;
  toggleTheme: () => void;
}

const THEME_STORAGE_KEY = "theme";
const THEME_CHANGE_EVENT = "atelier-theme-change";

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

function readStoredTheme(): ThemeMode {
  if (typeof window === "undefined") {
    return "system";
  }

  const storedValue = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (
    storedValue === "light" ||
    storedValue === "dark" ||
    storedValue === "system"
  ) {
    return storedValue;
  }

  return "system";
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") {
    return "light";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function resolveThemeMode(mode: ThemeMode): ResolvedTheme {
  return mode === "system" ? getSystemTheme() : mode;
}

function applyDocumentTheme(nextTheme: ThemeMode): void {
  const resolved = resolveThemeMode(nextTheme);
  const rootElement = document.documentElement;

  if (resolved === "dark") {
    rootElement.classList.add("dark");
  } else {
    rootElement.classList.remove("dark");
  }

  rootElement.style.colorScheme = resolved;
}

function subscribeThemeStore(onStoreChange: () => void): () => void {
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleMediaChange = () => {
    if (readStoredTheme() === "system") {
      applyDocumentTheme("system");
    }
    onStoreChange();
  };

  const handleStorageChange = (storageEvent: StorageEvent) => {
    if (storageEvent.key === THEME_STORAGE_KEY) {
      applyDocumentTheme(readStoredTheme());
      onStoreChange();
    }
  };

  const handleCustomChange = () => {
    onStoreChange();
  };

  mediaQuery.addEventListener("change", handleMediaChange);
  window.addEventListener("storage", handleStorageChange);
  window.addEventListener(THEME_CHANGE_EVENT, handleCustomChange);

  return () => {
    mediaQuery.removeEventListener("change", handleMediaChange);
    window.removeEventListener("storage", handleStorageChange);
    window.removeEventListener(THEME_CHANGE_EVENT, handleCustomChange);
  };
}

function getThemeSnapshot(): ThemeMode {
  return readStoredTheme();
}

function getServerThemeSnapshot(): ThemeMode {
  return "system";
}

function getResolvedSnapshot(): ResolvedTheme {
  return resolveThemeMode(readStoredTheme());
}

function getServerResolvedSnapshot(): ResolvedTheme {
  return "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = React.useSyncExternalStore(
    subscribeThemeStore,
    getThemeSnapshot,
    getServerThemeSnapshot
  );
  const resolvedTheme = React.useSyncExternalStore(
    subscribeThemeStore,
    getResolvedSnapshot,
    getServerResolvedSnapshot
  );

  React.useEffect(() => {
    applyDocumentTheme(theme);
  }, [theme]);

  const setTheme = React.useCallback((nextTheme: ThemeMode) => {
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    applyDocumentTheme(nextTheme);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  const toggleTheme = React.useCallback(() => {
    const nextResolved: ResolvedTheme =
      resolvedTheme === "dark" ? "light" : "dark";
    setTheme(nextResolved);
  }, [resolvedTheme, setTheme]);

  const contextValue = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
    }),
    [theme, resolvedTheme, setTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
