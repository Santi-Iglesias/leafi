import { describe, expect, it } from "vitest";
import {
  focusMainContent,
  MAIN_CONTENT_ID,
  type FocusableElementLike,
  type MainDocumentLike,
} from "@/lib/skipToContent";

interface MockElement extends FocusableElementLike {
  attributes: Map<string, string>;
  getFocusCalls(): number;
}

function createMockElement(hasTabIndex = true): MockElement {
  const attributes = new Map<string, string>();
  if (hasTabIndex) {
    attributes.set("tabindex", "-1");
  }
  let focusCalls = 0;

  return {
    attributes,
    hasAttribute: (name: string) => attributes.has(name),
    setAttribute: (name: string, value: string) => {
      attributes.set(name, value);
    },
    focus: () => {
      focusCalls += 1;
    },
    getFocusCalls: () => focusCalls,
  };
}

describe("focusMainContent", () => {
  it("focuses the element matching MAIN_CONTENT_ID without altering tabindex when already present", () => {
    const main = createMockElement(true);
    const doc: MainDocumentLike = {
      getElementById: (id) => (id === MAIN_CONTENT_ID ? main : null),
      querySelector: () => null,
    };

    expect(focusMainContent(doc)).toBe(true);
    expect(main.getFocusCalls()).toBe(1);
    expect(main.attributes.get("tabindex")).toBe("-1");
  });

  it("falls back to <main> and adds tabindex=-1 when missing", () => {
    const main = createMockElement(false);
    const doc: MainDocumentLike = {
      getElementById: () => null,
      querySelector: (selector) => (selector === "main" ? main : null),
    };

    expect(focusMainContent(doc)).toBe(true);
    expect(main.attributes.get("tabindex")).toBe("-1");
    expect(main.getFocusCalls()).toBe(1);
  });

  it("returns false when no document or main target exists", () => {
    expect(focusMainContent(null)).toBe(false);
    expect(
      focusMainContent({
        getElementById: () => null,
        querySelector: () => null,
      }),
    ).toBe(false);
  });
});
