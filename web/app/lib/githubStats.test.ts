import { describe, expect, it } from "vitest";
import {
  countFromLink,
  formatStat,
  isCompleteStats,
  mergeStatResults,
} from "./githubStats";

describe("GitHub stats helpers", () => {
  it("extracts the last page from a Link header", () => {
    const header =
      '<https://api.github.com/repositories/1/commits?per_page=1&page=2>; rel="next", <https://api.github.com/repositories/1/commits?per_page=1&page=412>; rel="last"';
    expect(countFromLink(header, 1)).toBe(412);
    expect(countFromLink(null, 3)).toBe(3);
    expect(countFromLink("<https://example.test>; rel=\"next\"", 7)).toBe(7);
  });

  it("only treats finite numeric stats as complete", () => {
    expect(
      isCompleteStats({ stars: 10, commits: 20, contributors: 5 }),
    ).toBe(true);
    expect(isCompleteStats({ stars: 10, commits: 20 })).toBe(false);
    expect(
      isCompleteStats({ stars: 10, commits: Number.NaN, contributors: 5 }),
    ).toBe(false);
    expect(isCompleteStats(null)).toBe(false);
  });

  it("merges partial results and formats numbers", () => {
    expect(
      mergeStatResults([
        { stars: 12 },
        { commits: 345 },
        { contributors: 6, stars: Number.NaN },
      ]),
    ).toEqual({ stars: 12, commits: 345, contributors: 6 });
    expect(formatStat(1234)).toBe("1,234");
    expect(formatStat(undefined)).toBeNull();
  });
});
