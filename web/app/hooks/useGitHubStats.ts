import { useEffect, useState } from "react";
import {
  GITHUB_REPO,
  STAT_KEYS,
  formatStat,
  isCompleteStats,
  mergeStatResults,
  readStatsCache,
  writeStatsCache,
  type GitHubStats,
  type StatKey,
} from "../lib/githubStats";

export interface GitHubStatsView {
  loading: boolean;
  showNote: boolean;
  cards: Record<
    StatKey,
    { hidden: boolean; loading: boolean; value: string | null }
  >;
}

async function fetchGitHub(url: string): Promise<Response> {
  const response = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!response.ok) {
    throw new Error(`GitHub request failed (${response.status})`);
  }
  return response;
}

async function fetchStarStat(): Promise<GitHubStats> {
  try {
    const response = await fetchGitHub(
      `https://api.github.com/repos/${GITHUB_REPO}`,
    );
    const repo: unknown = await response.json();
    const stargazers =
      repo && typeof repo === "object"
        ? (repo as Record<string, unknown>).stargazers_count
        : undefined;
    return typeof stargazers === "number" ? { stars: stargazers } : {};
  } catch {
    return {};
  }
}

async function fetchCountStat(
  path: string,
  key: "commits" | "contributors",
): Promise<GitHubStats> {
  try {
    const response = await fetchGitHub(
      `https://api.github.com/repos/${GITHUB_REPO}${path}`,
    );
    const page: unknown = await response.json();
    const fallback = Array.isArray(page) ? page.length : 0;
    // The Link header holds the last page number when paginated.
    const link = response.headers.get("Link");
    const match = link ? link.match(/[?&]page=(\d+)>;\s*rel="last"/) : null;
    const count = match ? Number(match[1]) : fallback;
    return { [key]: count };
  } catch {
    return {};
  }
}

export function buildStatsView(
  stats: GitHubStats,
  loaded: boolean,
): GitHubStatsView {
  const cards = {} as GitHubStatsView["cards"];
  let complete = true;

  for (const key of STAT_KEYS) {
    const formatted = loaded ? formatStat(stats[key]) : null;
    if (formatted) {
      cards[key] = { hidden: false, loading: false, value: formatted };
    } else {
      if (loaded) complete = false;
      cards[key] = {
        hidden: loaded,
        loading: !loaded,
        value: null,
      };
    }
  }

  return {
    loading: !loaded,
    showNote: loaded && !complete,
    cards,
  };
}

/** Loads live GitHub stats once per session (10 minute cache). */
export function useGitHubStats(): GitHubStatsView {
  const [stats, setStats] = useState<GitHubStats>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const cached = readStatsCache();
    if (cached) {
      // Defer so hydration matches the prerendered loading skeletons first.
      queueMicrotask(() => {
        if (cancelled) return;
        setStats(cached);
        setLoaded(true);
      });
      return () => {
        cancelled = true;
      };
    }

    Promise.all([
      fetchStarStat(),
      fetchCountStat("/commits?per_page=1", "commits"),
      fetchCountStat("/contributors?per_page=1&anon=0", "contributors"),
    ]).then((results) => {
      if (cancelled) return;
      const merged = mergeStatResults(results);
      if (isCompleteStats(merged)) {
        writeStatsCache(merged);
      } else {
        console.warn("Some live GitHub stats were unavailable.");
      }
      setStats(merged);
      setLoaded(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return buildStatsView(stats, loaded);
}
