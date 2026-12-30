export const SITE_URL = "https://sarfarosh-0.github.io/vanilla-js-projects-hub/";
export const REPO_URL = "https://github.com/Sarfarosh-0/vanilla-js-projects-hub";
export const SITE_NAME = "Vanilla JS Projects Hub";
export const PLACEHOLDER_THUMBNAIL = "assets/images/thumb-placeholder.svg";

// Cards shown before "View All Projects". Any project not listed here is still
// rendered, but appears after these six and starts hidden.
export const FEATURED_FOLDERS = [
  "calculator",
  "todo-app",
  "color-flipper",
  "digital-clock",
  "number-guessing-game",
  "expense-tracker",
] as const;
export const FEATURED_COUNT = FEATURED_FOLDERS.length;

// How many tags get their own chip; the remaining tags go in the "More" menu.
export const MAX_TAG_CHIPS = 5;
export const DIFFICULTIES = ["beginner", "intermediate", "advanced"] as const;

// Tags that need a hand-written label rather than naive title casing.
export const TAG_LABELS: Record<string, string> = {
  dom: "DOM",
  api: "APIs",
  apis: "APIs",
  bmi: "BMI",
  rgb: "RGB",
  css: "CSS",
  html: "HTML",
  json: "JSON",
  localstorage: "localStorage",
  setinterval: "setInterval",
  "es-modules": "ES Modules",
  "async-await": "Async/Await",
  crud: "CRUD",
  "hex-code": "Hex Code",
  "math-random": "Math Random",
  "form-validation": "Form Validation",
  "event-listener": "Event Listener",
  "click-events": "Click Events",
  "keyboard-events": "Keyboard Events",
  "dark-mode": "Dark Mode",
};

export interface TagCount {
  tag: string;
  count: number;
}

export function titleCaseDifficulty(difficulty: string): string {
  const value = String(difficulty || "beginner").toLowerCase();
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatTag(tag: string): string {
  if (TAG_LABELS[tag]) return TAG_LABELS[tag];
  return String(tag)
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Tag counts sorted by count (descending), then tag name. */
export function countTags(
  projects: ReadonlyArray<{ tags: readonly string[] }>,
): TagCount[] {
  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const tag of project.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
