import { describe, expect, it } from "vitest";
import {
  formatGeneratedAt,
  formatNumber,
  getRangeFromSearch,
  isValidFolder,
  parseLeaderboardData,
  projectSummary,
  updateRangeSearch,
} from "./leaderboard";

const validPayload = {
  generatedAt: "2026-12-30T12:00:00Z",
  ranges: {
    all: {
      contributors: [
        {
          login: "  alice  ",
          projects: 2,
          loc: 150,
          commits: 9,
          projectList: [
            { folder: "calculator", name: "Neon Calculator" },
            { folder: "Not Valid!", name: "" },
            null,
          ],
        },
        null,
        "ignore me",
      ],
      maintainer: { login: "", projects: 4, loc: 1000, commits: 50 },
    },
    "30d": {
      contributors: [],
      maintainer: null,
    },
  },
};

describe("leaderboard data validation", () => {
  it("normalizes valid data and skips malformed entries", () => {
    const data = parseLeaderboardData(validPayload);
    expect(data).not.toBeNull();
    if (!data) return;

    expect(data.ranges.all.contributors).toHaveLength(1);
    expect(data.ranges.all.contributors[0].login).toBe("alice");
    expect(data.ranges.all.contributors[0].projectList).toEqual([
      { folder: "calculator", name: "Neon Calculator", validFolder: true },
      { folder: "Not Valid!", name: "Not Valid!", validFolder: false },
    ]);
    expect(data.ranges.all.maintainer?.login).toBe("Sarfarosh-0");
    expect(data.ranges["30d"].contributors).toEqual([]);
    expect(data.ranges["30d"].maintainer).toBeNull();
  });

  it("rejects incomplete payloads", () => {
    expect(parseLeaderboardData(null)).toBeNull();
    expect(parseLeaderboardData({})).toBeNull();
    expect(parseLeaderboardData({ ranges: {} })).toBeNull();
    expect(
      parseLeaderboardData({
        ranges: { all: { contributors: [] }, "30d": {} },
      }),
    ).toBeNull();
    expect(
      parseLeaderboardData({
        ranges: { all: { contributors: "no" }, "30d": { contributors: [] } },
      }),
    ).toBeNull();
  });
});

describe("leaderboard formatting", () => {
  it("formats numbers and timestamps", () => {
    expect(formatNumber(1234)).toBe("1,234");
    expect(formatNumber(Number.NaN)).toBe("0");
    expect(formatNumber("12")).toBe("0");
    expect(formatGeneratedAt("2026-12-30T12:00:00Z")).toContain("2026");
    expect(formatGeneratedAt("not a date")).toBe("recently");
    expect(formatGeneratedAt(undefined)).toBe("recently");
  });

  it("validates project folders and builds summary labels", () => {
    expect(isValidFolder("todo-app")).toBe(true);
    expect(isValidFolder("calculator")).toBe(true);
    expect(isValidFolder("Todo-App")).toBe(false);
    expect(isValidFolder("a--b")).toBe(false);
    expect(isValidFolder("../secret")).toBe(false);
    expect(projectSummary(1)).toBe("View 1 project");
    expect(projectSummary(3)).toBe("View 3 projects");
  });

  it("reads and updates the range search parameter", () => {
    expect(getRangeFromSearch("")).toBe("all");
    expect(getRangeFromSearch("?range=30d")).toBe("30d");
    expect(getRangeFromSearch("?range=all")).toBe("all");
    expect(updateRangeSearch("", "30d")).toBe("?range=30d");
    expect(updateRangeSearch("?range=30d&tab=1", "all")).toBe("?tab=1");
    expect(updateRangeSearch("?range=30d", "all")).toBe("");
  });
});
