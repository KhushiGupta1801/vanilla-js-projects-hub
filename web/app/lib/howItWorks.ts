export const HIW_HEADER_OFFSET = 120;
export const HIW_COPY_FEEDBACK_MS = 2000;
export const HIW_COPY_SUCCESS_MESSAGE = "Code copied to clipboard.";
export const HIW_COPY_FAILURE_MESSAGE =
  "Copy failed. Select the code and copy it manually.";

export const HIW_TOC_ITEMS = [
  { id: "intro", label: "Introduction" },
  { id: "overview", label: "The big picture" },
  { id: "flow", label: "Step-by-step flow" },
  { id: "ladder", label: "Contribution ladder" },
  { id: "structure", label: "Project structure" },
  { id: "rules", label: "Rules and tech constraints" },
  { id: "automation", label: "Automation" },
  { id: "review", label: "Review and stale policy" },
  { id: "why", label: "Why this architecture" },
  { id: "faq", label: "FAQ" },
] as const;

export interface SectionPosition {
  id: string;
  top: number;
}

/**
 * Pick the last section whose top passed the sticky header, or the final
 * section when the viewport is already at the bottom of the page.
 */
export function pickActiveSection(
  sections: readonly SectionPosition[],
  atPageBottom: boolean,
): string | null {
  if (sections.length === 0) return null;

  let activeId = sections[0].id;
  for (const section of sections) {
    if (section.top <= HIW_HEADER_OFFSET) {
      activeId = section.id;
    }
  }

  if (atPageBottom) {
    activeId = sections[sections.length - 1].id;
  }

  return activeId;
}
