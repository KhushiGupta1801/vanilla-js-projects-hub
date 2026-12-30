export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "vanilla-hub:theme";
export const THEME_COLORS: Record<Theme, string> = {
  light: "#FFFFFF",
  dark: "#0B0B0C",
};

// Runs before first paint so the root element always has an explicit palette.
export const THEME_INIT_SCRIPT = `(function () {
  var root = document.documentElement;
  root.classList.add("js");

  var stored = null;
  try {
    stored = window.localStorage.getItem("vanilla-hub:theme");
  } catch (error) {
    stored = null;
  }

  var prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  var theme =
    stored === "dark" || stored === "light"
      ? stored
      : prefersDark
        ? "dark"
        : "light";

  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", theme === "dark" ? "#0B0B0C" : "#FFFFFF");
  }
})();`;

export function readStoredTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}

export function storeTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The choice still applies to this page view.
  }
}

export function applyThemeToDocument(theme: Theme): void {
  const isDark = theme === "dark";
  document.documentElement.setAttribute(
    "data-theme",
    isDark ? "dark" : "light",
  );
  document.documentElement.style.colorScheme = theme;
  const themeColorMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (themeColorMeta) {
    themeColorMeta.setAttribute("content", THEME_COLORS[theme]);
  }
}

export function getDocumentTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}
