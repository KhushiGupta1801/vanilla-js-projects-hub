import { describe, expect, it } from "vitest";
import {
  CURATED_TOPICS,
  buildCuratedTopicOptions,
  matchesCuratedTopic,
} from "./curatedTopics";

describe("curatedTopics", () => {
  it("defines the seven approved topic groups with their raw tags", () => {
    expect(
      CURATED_TOPICS.map((topic) => [topic.id, topic.label, topic.tags]),
    ).toEqual([
      ["games", "Games", ["game", "arcade"]],
      [
        "clocks-timers",
        "Clocks & timers",
        ["clock", "timer", "stopwatch", "time"],
      ],
      [
        "productivity",
        "Productivity",
        ["todo", "productivity", "habits", "tracker", "typing"],
      ],
      [
        "calculators-money",
        "Calculators & money",
        ["calculator", "finance", "currency", "tip", "bmi"],
      ],
      ["audio-media", "Audio & media", ["media", "audio", "music", "youtube"]],
      [
        "color-random",
        "Color & random",
        ["color", "colors", "rgb", "hex-code", "random"],
      ],
      [
        "apis-forms",
        "APIs & forms",
        ["api", "fetch", "forms", "form-validation", "validation", "auth"],
      ],
    ]);
  });

  it("covers every mapped tag with at least one topic group", () => {
    for (const topic of CURATED_TOPICS) {
      expect(topic.tags.length).toBeGreaterThan(0);
      for (const tag of topic.tags) {
        expect(
          CURATED_TOPICS.some((candidate) => candidate.tags.includes(tag)),
          tag,
        ).toBe(true);
      }
    }
  });

  it("allows overlapping membership across topic groups", () => {
    // A project with tags from two groups appears in both topic counts.
    const projects = [
      { tags: ["game", "random"] },
      { tags: ["audio", "youtube", "music"] },
      { tags: ["counter", "state"] },
    ];
    expect(matchesCuratedTopic(projects[0].tags, "games")).toBe(true);
    expect(matchesCuratedTopic(projects[0].tags, "color-random")).toBe(true);
    expect(matchesCuratedTopic(projects[0].tags, "audio-media")).toBe(false);

    const options = buildCuratedTopicOptions(projects);
    expect(
      options.find((option) => option.value === "audio-media")?.count,
    ).toBe(1);
    expect(options.find((option) => option.value === "games")?.count).toBe(1);
    expect(
      options.find((option) => option.value === "color-random")?.count,
    ).toBe(1);
    // The game project counts once for each of its two matching topics.
    expect(options.reduce((sum, option) => sum + option.count, 0)).toBe(3);
  });

  it("falls back to raw tag matching for unknown topic ids", () => {
    expect(matchesCuratedTopic(["counter", "state"], "counter")).toBe(true);
    expect(matchesCuratedTopic(["counter", "state"], "arcade")).toBe(false);
  });
});
