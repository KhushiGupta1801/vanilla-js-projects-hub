import { useEffect, useSyncExternalStore } from "react";
import {
  applyThemeToDocument,
  getDocumentTheme,
  readStoredTheme,
  storeTheme,
  type Theme,
} from "../lib/theme";
import { MoonIcon, SunIcon } from "./Icons";

const THEME_EVENT = "vanilla-hub:theme-change";

function subscribeToTheme(onChange: () => void): () => void {
  const darkQuery = window.matchMedia?.("(prefers-color-scheme: dark)");
  const handleSystemTheme = (event: MediaQueryListEvent) => {
    if (readStoredTheme()) return;
    const next: Theme = event.matches ? "dark" : "light";
    applyThemeToDocument(next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  window.addEventListener(THEME_EVENT, onChange);
  if (darkQuery?.addEventListener) {
    darkQuery.addEventListener("change", handleSystemTheme);
    return () => {
      window.removeEventListener(THEME_EVENT, onChange);
      darkQuery.removeEventListener("change", handleSystemTheme);
    };
  }

  darkQuery?.addListener(handleSystemTheme);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    darkQuery?.removeListener(handleSystemTheme);
  };
}

function getServerTheme(): Theme {
  return "light";
}

export function ThemeToggle() {
  // Server and hydration markup stay light until the client snapshot syncs.
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getDocumentTheme,
    getServerTheme,
  );
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const toggleTheme = () => {
    const next: Theme = getDocumentTheme() === "dark" ? "light" : "dark";
    applyThemeToDocument(next);
    storeTheme(next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  return (
    <button
      className="theme-toggle"
      id="theme-toggle"
      type="button"
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      onClick={toggleTheme}
    >
      <MoonIcon className="icon icon-moon" />
      <SunIcon className="icon icon-sun" />
    </button>
  );
}
