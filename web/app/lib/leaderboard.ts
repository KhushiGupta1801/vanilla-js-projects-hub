export type RangeKey = "all" | "30d";

export interface LeaderboardProject {
  folder: string;
  name: string;
  validFolder: boolean;
}

export interface LeaderboardPerson {
  login: string;
  projects: unknown;
  loc: unknown;
  commits: unknown;
  projectList: LeaderboardProject[];
}

export interface LeaderboardRange {
  contributors: LeaderboardPerson[];
  maintainer: LeaderboardPerson | null;
}

export interface LeaderboardData {
  generatedAt: unknown;
  ranges: Record<RangeKey, LeaderboardRange>;
}

const FOLDER_PATTERN = /^[a-z]+(-[a-z]+)*$/;

export function isValidFolder(folder: unknown): folder is string {
  return typeof folder === "string" && FOLDER_PATTERN.test(folder);
}

export function formatNumber(value: unknown): string {
  return typeof value === "number" && Number.isFinite(value)
    ? value.toLocaleString("en")
    : "0";
}

export function formatGeneratedAt(value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") {
    return "recently";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "recently";
  const formatted = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
  return `${formatted} UTC`;
}

export function getRangeFromSearch(search: string): RangeKey {
  const params = new URLSearchParams(search);
  return params.get("range") === "30d" ? "30d" : "all";
}

/** Returns the updated search string (including the leading "?"), or "". */
export function updateRangeSearch(search: string, range: RangeKey): string {
  const params = new URLSearchParams(search);
  if (range === "30d") {
    params.set("range", "30d");
  } else {
    params.delete("range");
  }
  const next = params.toString();
  return next ? `?${next}` : "";
}

export function projectSummary(count: number): string {
  return `View ${count} ${count === 1 ? "project" : "projects"}`;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function normalizeProjectList(value: unknown): LeaderboardProject[] {
  if (!Array.isArray(value)) return [];

  const projects: LeaderboardProject[] = [];
  for (const item of value) {
    const record = asRecord(item);
    if (!record) continue;
    const folder = record.folder;
    const name =
      typeof record.name === "string" && record.name.trim()
        ? record.name.trim()
        : typeof folder === "string"
          ? folder
          : "Project";
    projects.push({
      folder: typeof folder === "string" ? folder : "",
      name,
      validFolder: isValidFolder(folder),
    });
  }
  return projects;
}

function normalizePerson(
  value: Record<string, unknown>,
  fallbackLogin: string,
): LeaderboardPerson {
  const login =
    typeof value.login === "string" && value.login.trim()
      ? value.login.trim()
      : fallbackLogin;

  return {
    login,
    projects: value.projects,
    loc: value.loc,
    commits: value.commits,
    projectList: normalizeProjectList(value.projectList),
  };
}

function normalizeRange(value: Record<string, unknown>): LeaderboardRange {
  const rawContributors = Array.isArray(value.contributors)
    ? value.contributors
    : [];
  const contributors: LeaderboardPerson[] = [];
  for (const item of rawContributors) {
    const record = asRecord(item);
    if (record) contributors.push(normalizePerson(record, ""));
  }

  const maintainerRecord = asRecord(value.maintainer);
  const maintainer = maintainerRecord
    ? normalizePerson(maintainerRecord, "Sarfarosh-0")
    : null;

  return { contributors, maintainer };
}

/** Validates the leaderboard payload; invalid ranges make it unavailable. */
export function parseLeaderboardData(raw: unknown): LeaderboardData | null {
  const data = asRecord(raw);
  const ranges = asRecord(data?.ranges);
  if (!data || !ranges) return null;

  const all = asRecord(ranges.all);
  const recent = asRecord(ranges["30d"]);
  if (
    !all ||
    !Array.isArray(all.contributors) ||
    !recent ||
    !Array.isArray(recent.contributors)
  ) {
    return null;
  }

  return {
    generatedAt: data.generatedAt,
    ranges: {
      all: normalizeRange(all),
      "30d": normalizeRange(recent),
    },
  };
}
