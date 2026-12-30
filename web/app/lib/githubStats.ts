export const GITHUB_REPO = "Sarfarosh-0/vanilla-js-projects-hub";
export const STATS_CACHE_KEY = "vanilla-hub:github-stats";
export const STATS_CACHE_MS = 10 * 60 * 1000;

export const STAT_KEYS = ["stars", "commits", "contributors"] as const;
export type StatKey = (typeof STAT_KEYS)[number];

export type GitHubStats = Partial<Record<StatKey, number>>;
export type CompleteStats = Record<StatKey, number>;

export interface StatsCache {
  savedAt: number;
  data: CompleteStats;
}

export function hasStatValue(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function isCompleteStats(data: unknown): data is CompleteStats {
  if (!data || typeof data !== "object") return false;
  const record = data as Record<string, unknown>;
  return STAT_KEYS.every((key) => hasStatValue(record[key]));
}

export function countFromLink(
  linkHeader: string | null,
  fallback: number,
): number {
  if (!linkHeader) return fallback;
  const match = linkHeader.match(/[?&]page=(\d+)>;\s*rel="last"/);
  return match ? Number(match[1]) : fallback;
}

export function formatStat(value: unknown): string | null {
  return hasStatValue(value) ? value.toLocaleString("en") : null;
}

export function mergeStatResults(results: GitHubStats[]): GitHubStats {
  const stats: GitHubStats = {};
  for (const result of results) {
    for (const key of STAT_KEYS) {
      const value = result[key];
      if (hasStatValue(value)) {
        stats[key] = value;
      }
    }
  }
  return stats;
}

export function readStatsCache(now = Date.now()): CompleteStats | null {
  try {
    const raw = sessionStorage.getItem(STATS_CACHE_KEY);
    if (!raw) return null;
    const cached: unknown = JSON.parse(raw);
    if (!cached || typeof cached !== "object") return null;
    const record = cached as Record<string, unknown>;
    if (
      typeof record.savedAt !== "number" ||
      now - record.savedAt > STATS_CACHE_MS ||
      !isCompleteStats(record.data)
    ) {
      return null;
    }
    return record.data;
  } catch {
    return null;
  }
}

export function writeStatsCache(
  data: CompleteStats,
  now = Date.now(),
): void {
  try {
    const payload: StatsCache = { savedAt: now, data };
    sessionStorage.setItem(STATS_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Storage can be unavailable (for example in private mode).
  }
}
