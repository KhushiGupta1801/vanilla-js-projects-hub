import fs from "node:fs";
import path from "node:path";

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

// Top-level folders that are repository infrastructure, not projects.
const IGNORED_DIRS = new Set([
  ".git",
  ".github",
  "node_modules",
  "scripts",
  "docs",
  "scratch",
  "assets",
  "web",
]);

export interface Project {
  folder: string;
  name: string;
  description: string;
  author: string;
  difficulty: string;
  tags: string[];
  requiresApiKey: boolean;
  thumbnail: string;
  demoUrl: string;
  codeUrl: string;
}

export interface TagCount {
  tag: string;
  count: number;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function titleCaseDifficulty(difficulty: string): string {
  const value = String(difficulty || "beginner").toLowerCase();
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatTag(tag: string): string {
  if (TAG_LABELS[tag]) return TAG_LABELS[tag];
  return String(tag)
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function resolveThumbnail(
  rootDir: string,
  folder: string,
  metadata: Record<string, unknown>,
): string {
  const custom =
    typeof metadata.thumbnail === "string" ? metadata.thumbnail.trim() : "";

  if (custom) {
    const relative = custom.replace(/^\.?\//, "");
    if (fs.existsSync(path.join(rootDir, relative))) {
      return relative;
    }
    console.warn(
      `Warning: thumbnail "${custom}" for ${folder} was not found, using the placeholder.`,
    );
  }

  const conventional = `assets/images/thumb-${folder}.svg`;
  if (fs.existsSync(path.join(rootDir, conventional))) {
    return conventional;
  }

  return PLACEHOLDER_THUMBNAIL;
}

function findRepoRoot(): string {
  let current = path.resolve(process.cwd());

  while (true) {
    if (fs.existsSync(path.join(current, "scripts", "lib", "projects.mts"))) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) {
      return path.resolve(process.cwd(), "..");
    }
    current = parent;
  }
}

/**
 * Reads every valid project folder (project.json, index.html, README.md) and
 * returns the projects sorted alphabetically by name.
 */
export function getProjects(rootDir: string = findRepoRoot()): Project[] {
  const entries = fs.readdirSync(rootDir, { withFileTypes: true });
  const projects: Project[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory() || IGNORED_DIRS.has(entry.name)) {
      continue;
    }

    const projectJsonPath = path.join(rootDir, entry.name, "project.json");
    const indexPath = path.join(rootDir, entry.name, "index.html");
    const readmePath = path.join(rootDir, entry.name, "README.md");

    if (
      fs.existsSync(projectJsonPath) &&
      fs.existsSync(indexPath) &&
      fs.existsSync(readmePath)
    ) {
      try {
        const metadata = asRecord(
          JSON.parse(fs.readFileSync(projectJsonPath, "utf8")) as unknown,
        );
        projects.push({
          folder: entry.name,
          name:
            typeof metadata.name === "string" && metadata.name.trim()
              ? metadata.name
              : entry.name,
          description:
            typeof metadata.description === "string"
              ? metadata.description
              : "",
          author:
            typeof metadata.author === "string" ? metadata.author.trim() : "",
          difficulty: String(metadata.difficulty || "beginner").toLowerCase(),
          tags: Array.isArray(metadata.tags)
            ? metadata.tags.filter(
                (tag): tag is string => typeof tag === "string",
              )
            : [],
          requiresApiKey: Boolean(metadata.requiresApiKey),
          thumbnail: resolveThumbnail(rootDir, entry.name, metadata),
          demoUrl: `./${entry.name}/index.html`,
          codeUrl: `${REPO_URL}/tree/main/${entry.name}`,
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);
        console.error(`Error parsing ${projectJsonPath}:`, message);
      }
    }
  }

  projects.sort((a, b) => a.name.localeCompare(b.name));
  return projects;
}

/**
 * Featured projects keep the order defined in FEATURED_FOLDERS; everything
 * else follows alphabetically.
 */
export function orderProjects(projects: Project[]): Project[] {
  const byFolder = new Map(projects.map((project) => [project.folder, project]));
  const featured = FEATURED_FOLDERS.map((folder) => byFolder.get(folder)).filter(
    (project): project is Project => Boolean(project),
  );
  const featuredSet = new Set(featured.map((project) => project.folder));
  const rest = projects.filter((project) => !featuredSet.has(project.folder));
  return [...featured, ...rest];
}

/** Tag counts sorted by count (descending), then tag name. */
export function countTags(projects: Project[]): TagCount[] {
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

export { formatTag, titleCaseDifficulty };
