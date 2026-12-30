import { describe, expect, it } from "vitest";
import {
  HIW_COPY_FAILURE_MESSAGE,
  HIW_COPY_FEEDBACK_MS,
  HIW_COPY_SUCCESS_MESSAGE,
  HIW_HEADER_OFFSET,
  HIW_TOC_ITEMS,
  pickActiveSection,
} from "./howItWorks";

describe("how it works table of contents", () => {
  it("lists all ten documentation sections", () => {
    expect(HIW_TOC_ITEMS.map((item) => item.id)).toEqual([
      "intro",
      "overview",
      "flow",
      "ladder",
      "structure",
      "rules",
      "automation",
      "review",
      "why",
      "faq",
    ]);
  });

  it("picks the last section above the header offset", () => {
    const sections = [
      { id: "intro", top: 200 },
      { id: "overview", top: 80 },
      { id: "flow", top: 30 },
      { id: "ladder", top: 400 },
    ];
    expect(pickActiveSection(sections, false)).toBe("flow");
    expect(pickActiveSection(sections, false)).not.toBe("intro");
  });

  it("falls back to the first section before any scrolling", () => {
    expect(
      pickActiveSection(
        [
          { id: "intro", top: 300 },
          { id: "overview", top: 600 },
        ],
        false,
      ),
    ).toBe("intro");
    expect(pickActiveSection([], false)).toBeNull();
  });

  it("uses a section exactly at the header offset and page bottom override", () => {
    const sections = [
      { id: "intro", top: HIW_HEADER_OFFSET },
      { id: "overview", top: HIW_HEADER_OFFSET + 1 },
    ];
    expect(pickActiveSection(sections, false)).toBe("intro");
    expect(pickActiveSection(sections, true)).toBe("overview");
  });

  it("keeps the copy feedback messages and timing stable", () => {
    expect(HIW_COPY_SUCCESS_MESSAGE).toBe("Code copied to clipboard.");
    expect(HIW_COPY_FAILURE_MESSAGE).toBe(
      "Copy failed. Select the code and copy it manually.",
    );
    expect(HIW_COPY_FEEDBACK_MS).toBe(2000);
  });
});
