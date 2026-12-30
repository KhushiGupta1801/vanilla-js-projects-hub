import { matchesCuratedTopic } from "./curatedTopics";
import type { HomeFilterOption, HomeProject } from "./homeData";

export interface FilterState {
  difficulty: string;
  tag: string;
  query: string;
  expanded: boolean;
}

export const INITIAL_FILTER_STATE: FilterState = {
  difficulty: "",
  tag: "",
  query: "",
  expanded: false,
};

export interface ActiveFilter {
  type: "difficulty" | "tag" | "query";
  value: string;
  label: string;
}

export interface HomeView {
  filtering: boolean;
  visible: boolean[];
  shown: number;
  gridExpanded: boolean;
  statusText: string;
  showEmptyState: boolean;
  showViewAll: boolean;
  viewAllExpanded: boolean;
}

export function matchesProject(
  project: HomeProject,
  filters: Pick<FilterState, "difficulty" | "tag" | "query">,
): boolean {
  if (filters.difficulty && project.difficulty !== filters.difficulty) {
    return false;
  }
  if (filters.tag && !matchesCuratedTopic(project.tags, filters.tag)) {
    return false;
  }
  if (filters.query && !project.searchText.includes(filters.query)) {
    return false;
  }
  return true;
}

export function isFiltering(
  state: Pick<FilterState, "difficulty" | "tag" | "query">,
): boolean {
  return Boolean(state.difficulty || state.tag || state.query);
}

export function getStatusText(
  total: number,
  shown: number,
  filtering: boolean,
  expanded: boolean,
  featuredCount: number,
): string {
  if (total === 0) return "";

  const totalLabel = `${total}${total === 1 ? " project." : " projects."}`;

  if (filtering) {
    return `Showing ${shown} of ${totalLabel}`;
  }
  if (expanded || total <= featuredCount) {
    return `Showing all ${totalLabel}`;
  }
  return `Showing ${shown} featured ${
    shown === 1 ? "project" : "projects"
  } of ${total}.`;
}

export function computeHomeView(
  projects: readonly HomeProject[],
  state: FilterState,
  featuredCount: number,
): HomeView {
  const filtering = isFiltering(state);
  const visible = projects.map(
    (project, index) =>
      matchesProject(project, state) &&
      (filtering || state.expanded || index < featuredCount),
  );
  const shown = visible.filter(Boolean).length;
  const gridExpanded = state.expanded && !filtering;

  return {
    filtering,
    visible,
    shown,
    gridExpanded,
    statusText: getStatusText(
      projects.length,
      shown,
      filtering,
      state.expanded,
      featuredCount,
    ),
    showEmptyState: projects.length > 0 && shown === 0,
    showViewAll: projects.length > featuredCount && !filtering,
    viewAllExpanded: gridExpanded,
  };
}

export function getActiveFilters(
  state: Pick<FilterState, "difficulty" | "tag" | "query">,
  difficulties: readonly HomeFilterOption[],
  tags: readonly HomeFilterOption[],
  queryInput: string,
): ActiveFilter[] {
  const items: ActiveFilter[] = [];

  if (state.difficulty) {
    const match = difficulties.find(
      (option) => option.value === state.difficulty,
    );
    items.push({
      type: "difficulty",
      value: state.difficulty,
      label: match?.label ?? state.difficulty,
    });
  }

  if (state.tag) {
    const match = tags.find((option) => option.value === state.tag);
    items.push({
      type: "tag",
      value: state.tag,
      label: match?.label ?? state.tag,
    });
  }

  if (state.query) {
    items.push({
      type: "query",
      value: state.query,
      label: `"${queryInput.trim() || state.query}"`,
    });
  }

  return items;
}
