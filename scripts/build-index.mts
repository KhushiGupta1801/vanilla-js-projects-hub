import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getProjects,
  orderProjects,
  SITE_URL,
  type Project,
} from "./lib/projects.mts";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const README_PATH = path.join(ROOT_DIR, "README.md");
const SITEMAP_PATH = path.join(ROOT_DIR, "sitemap.xml");

const START_MARKER = "<!-- PROJECTS-TABLE-START -->";
const END_MARKER = "<!-- PROJECTS-TABLE-END -->";

const CHECK_MODE = process.argv.includes("--check");

function generateMarkdownTable(projects: Project[]): string {
  let table = "| Project | Description | Difficulty | Tags |\n";
  table += "|:--|:--|:--|:--|\n";

  for (const project of projects) {
    const projectLink = `[${project.name}](./${project.folder}/index.html)`;
    const tagsFormatted =
      project.tags.length > 0
        ? project.tags.map((tag) => `\`${tag}\``).join(" ")
        : "-";
    const difficultyFormatted = project.difficulty
      ? project.difficulty.charAt(0).toUpperCase() +
        project.difficulty.slice(1).toLowerCase()
      : "Beginner";

    let description = project.description || "";
    if (project.requiresApiKey) {
      description += " *(🔑 API key required)*";
    }

    table += `| ${projectLink} | ${description} | ${difficultyFormatted} | ${tagsFormatted} |\n`;
  }

  return table.trim();
}

function updateReadme(projects: Project[]): void {
  if (!fs.existsSync(README_PATH)) {
    console.error("README.md not found at", README_PATH);
    process.exit(1);
  }

  const readmeContent = fs
    .readFileSync(README_PATH, "utf8")
    .replace(/\r\n/g, "\n");

  if (
    !readmeContent.includes(START_MARKER) ||
    !readmeContent.includes(END_MARKER)
  ) {
    console.error(
      `Markers ${START_MARKER} and/or ${END_MARKER} not found in README.md`,
    );
    process.exit(1);
  }

  const tableMarkdown = generateMarkdownTable(projects);
  const startIndex = readmeContent.indexOf(START_MARKER) + START_MARKER.length;
  const endIndex = readmeContent.indexOf(END_MARKER);

  const newReadmeContent =
    readmeContent.substring(0, startIndex) +
    "\n\n" +
    tableMarkdown +
    "\n\n" +
    readmeContent.substring(endIndex);

  if (CHECK_MODE) {
    if (newReadmeContent !== readmeContent) {
      console.error("README.md project table is out of date.");
      console.error(
        "Run `node scripts/build-index.mts` and commit the result.",
      );
      process.exit(1);
    }
    console.log("README.md project table is up to date.");
    return;
  }

  fs.writeFileSync(README_PATH, newReadmeContent, "utf8");
  console.log("README.md index table updated successfully!");
}

function renderSitemap(projects: Project[]): string {
  const ordered = orderProjects(projects);
  const urls = [
    SITE_URL,
    `${SITE_URL}how-it-works/`,
    `${SITE_URL}leaderboard/`,
    ...ordered.map((project) => `${SITE_URL}${project.folder}/index.html`),
  ];

  const entries = urls
    .map((url) => `  <url>\n    <loc>${url}</loc>\n  </url>`)
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

function buildSitemap(projects: Project[]): void {
  const xml = renderSitemap(projects);
  const urlCount = 3 + projects.length;

  if (CHECK_MODE) {
    const current = fs.existsSync(SITEMAP_PATH)
      ? fs.readFileSync(SITEMAP_PATH, "utf8").replace(/\r\n/g, "\n")
      : "";
    if (current !== xml) {
      console.error("sitemap.xml is out of date.");
      console.error(
        "Run `node scripts/build-index.mts` and commit the result.",
      );
      process.exit(1);
    }
    console.log(`sitemap.xml is up to date (${urlCount} URLs).`);
    return;
  }

  fs.writeFileSync(SITEMAP_PATH, xml, "utf8");
  console.log(`sitemap.xml generated with ${urlCount} URLs.`);
}

function main(): void {
  const projects = getProjects(ROOT_DIR);
  console.log(`Found ${projects.length} valid projects.`);

  updateReadme(projects);
  buildSitemap(projects);
}

main();
