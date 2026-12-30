import type { HomeFilterOption, HomeProject } from "./homeData";

export interface CuratedTopic {
  id: string;
  label: string;
  tags: readonly string[];
}

/**
 * UI-only topic groups. A project can belong to several topics when its raw
 * tags appear in more than one group; project.json is never rewritten.
 */
export const CURATED_TOPICS: readonly CuratedTopic[] = [
  { id: "games", label: "Games", tags: ["game", "arcade"] },
  {
    id: "clocks-timers",
    label: "Clocks & timers",
    tags: ["clock", "timer", "stopwatch", "time"],
  },
  {
    id: "productivity",
    label: "Productivity",
    tags: ["todo", "productivity", "habits", "tracker", "typing"],
  },
  {
    id: "calculators-money",
    label: "Calculators & money",
    tags: ["calculator", "finance", "currency", "tip", "bmi"],
  },
  {
    id: "audio-media",
    label: "Audio & media",
    tags: ["media", "audio", "music", "youtube"],
  },
  {
    id: "color-random",
    label: "Color & random",
    tags: ["color", "colors", "rgb", "hex-code", "random"],
  },
  {
    id: "apis-forms",
    label: "APIs & forms",
    tags: ["api", "fetch", "forms", "form-validation", "validation", "auth"],
  },
];

const TOPIC_BY_ID = new Map(CURATED_TOPICS.map((topic) => [topic.id, topic]));

export function getCuratedTopic(id: string): CuratedTopic | undefined {
  return TOPIC_BY_ID.get(id);
}

/** True when any raw project tag belongs to the selected topic group. */
export function matchesCuratedTopic(
  projectTags: readonly string[],
  topicId: string,
): boolean {
  const topic = TOPIC_BY_ID.get(topicId);
  if (!topic) return projectTags.includes(topicId);
  return projectTags.some((tag) => topic.tags.includes(tag));
}

/** Builds the topic chip options and live counts for the explorer toolbar. */
export function buildCuratedTopicOptions(
  projects: ReadonlyArray<Pick<HomeProject, "tags">>,
): HomeFilterOption[] {
  return CURATED_TOPICS.map((topic) => ({
    value: topic.id,
    label: topic.label,
    count: projects.filter((project) =>
      matchesCuratedTopic(project.tags, topic.id),
    ).length,
  }));
}
