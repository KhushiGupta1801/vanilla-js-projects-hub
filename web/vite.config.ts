import { fileURLToPath } from "node:url";
import path from "node:path";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";
import { getProjects, orderProjects } from "../scripts/lib/projects.mts";
import { buildHomeData } from "./app/lib/homeData.ts";

const VIRTUAL_PROJECTS_ID = "virtual:projects-data";
const RESOLVED_VIRTUAL_PROJECTS_ID = `\0${VIRTUAL_PROJECTS_ID}`;

// The home route prerenders with fs-based project data; client navigations
// need the same payload, so it is embedded as a virtual module at build time.
function projectsDataPlugin(): Plugin {
  const repoRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
  );

  return {
    name: "projects-data",
    resolveId(id) {
      return id === VIRTUAL_PROJECTS_ID
        ? RESOLVED_VIRTUAL_PROJECTS_ID
        : undefined;
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_PROJECTS_ID) return null;
      const data = buildHomeData(orderProjects(getProjects(repoRoot)));
      return `export default ${JSON.stringify(data)};`;
    },
  };
}

export default defineConfig({
  base: "/vanilla-js-projects-hub/",
  plugins: [tailwindcss(), reactRouter(), projectsDataPlugin()],
});
