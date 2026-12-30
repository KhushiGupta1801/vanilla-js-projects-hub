import { describe, expect, it } from "vitest";
import type { HomeFilterOption, HomeProject } from "./homeData";
import {
  INITIAL_FILTER_STATE,
  computeHomeView,
  getActiveFilters,
  getStatusText,
  matchesProject,
} from "./projectFilters";

function project(
  overrides: Partial<HomeProject> & Pick<HomeProject, "folder" | "name">,
): HomeProject {
  return {
    description: "",
    author: "tester",
    difficulty: "beginner",
    difficultyLabel: "Beginner",
    tags: [],
    tagLabels: [],
    requiresApiKey: false,
    thumbnail: "assets/images/thumb-placeholder.svg",
    demoUrl: `./${overrides.folder}/index.html`,
    codeUrl: `https://github.com/example/repo/tree/main/${overrides.folder}`,
    searchText: `${overrides.name} ${overrides.folder} beginner`.toLowerCase(),
    ...overrides,
  };
}

const projects = [
  project({
    folder: "calculator",
    name: "Neon Calculator",
    tags: ["calculator", "math"],
    difficulty: "beginner",
    searchText: "neon calculator calculator beginner calculator math",
  }),
  project({
    folder: "todo-app",
    name: "Advanced To-Do App",
    tags: ["todo", "localstorage"],
    difficulty: "intermediate",
    difficultyLabel: "Intermediate",
    searchText: "advanced to-do app todo-app intermediate todo localstorage",
  }),
  project({
    folder: "weather-app",
    name: "Weather App",
    tags: ["weather", "api"],
    difficulty: "intermediate",
    difficultyLabel: "Intermediate",
    searchText: "weather app weather-app intermediate weather api",
  }),
];

describe("project filtering", () => {
  it("matches difficulty, tag, and search text together", () => {
    expect(
      matchesProject(projects[1], {
        difficulty: "intermediate",
        tag: "todo",
        query: "storage",
      }),
    ).toBe(true);
    expect(
      matchesProject(projects[1], {
        difficulty: "beginner",
        tag: "",
        query: "",
      }),
    ).toBe(false);
    expect(
      matchesProject(projects[1], {
        difficulty: "",
        tag: "math",
        query: "",
      }),
    ).toBe(false);
  });

  it("shows featured projects first and expands on demand", () => {
    const initial = computeHomeView(projects, INITIAL_FILTER_STATE, 1);
    expect(initial.visible).toEqual([true, false, false]);
    expect(initial.statusText).toBe("Showing 1 featured project of 3.");
    expect(initial.showViewAll).toBe(true);
    expect(initial.viewAllExpanded).toBe(false);

    const expanded = computeHomeView(
      projects,
      { ...INITIAL_FILTER_STATE, expanded: true },
      1,
    );
    expect(expanded.visible).toEqual([true, true, true]);
    expect(expanded.statusText).toBe("Showing all 3 projects.");
    expect(expanded.viewAllExpanded).toBe(true);
  });

  it("filters all cards regardless of the featured limit", () => {
    const view = computeHomeView(
      projects,
      {
        difficulty: "",
        tag: "api",
        query: "",
        expanded: false,
      },
      1,
    );
    expect(view.visible).toEqual([false, false, true]);
    expect(view.filtering).toBe(true);
    expect(view.gridExpanded).toBe(false);
    expect(view.showViewAll).toBe(false);
    expect(view.statusText).toBe("Showing 1 of 3 projects.");
  });

  it("shows the empty state when nothing matches", () => {
    const view = computeHomeView(
      projects,
      {
        difficulty: "",
        tag: "",
        query: "missing",
        expanded: true,
      },
      1,
    );
    expect(view.shown).toBe(0);
    expect(view.showEmptyState).toBe(true);
    expect(view.statusText).toBe("Showing 0 of 3 projects.");
  });

  it("formats singular and plural status messages", () => {
    expect(getStatusText(1, 1, false, false, 1)).toBe(
      "Showing all 1 project.",
    );
    expect(getStatusText(0, 0, false, false, 0)).toBe("");
  });
});

describe("active filter labels", () => {
  const difficulties: HomeFilterOption[] = [
    { value: "beginner", label: "Beginner", count: 1 },
    { value: "intermediate", label: "Intermediate", count: 2 },
  ];
  const tags: HomeFilterOption[] = [
    { value: "api", label: "APIs", count: 1 },
  ];

  it("lists difficulty, tag, and quoted search labels in order", () => {
    expect(
      getActiveFilters(
        { difficulty: "intermediate", tag: "api", query: "weather" },
        difficulties,
        tags,
        "  Weather ",
      ),
    ).toEqual([
      { type: "difficulty", value: "intermediate", label: "Intermediate" },
      { type: "tag", value: "api", label: "APIs" },
      { type: "query", value: "weather", label: '"Weather"' },
    ]);
  });

  it("falls back to raw values for unknown options", () => {
    expect(
      getActiveFilters(
        { difficulty: "advanced", tag: "canvas", query: "" },
        difficulties,
        tags,
        "",
      ),
    ).toEqual([
      { type: "difficulty", value: "advanced", label: "advanced" },
      { type: "tag", value: "canvas", label: "canvas" },
    ]);
  });
});
