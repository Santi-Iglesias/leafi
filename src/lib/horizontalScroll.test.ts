import { describe, expect, it } from "vitest";
import { calculateHorizontalScrollTarget } from "@/lib/horizontalScroll";

describe("calculateHorizontalScrollTarget", () => {
  it("returns null when item and padding already fit inside the viewport", () => {
    expect(
      calculateHorizontalScrollTarget({
        itemLeft: 100,
        itemWidth: 120,
        scrollLeft: 0,
        clientWidth: 375,
        padding: 12,
      }),
    ).toBeNull();
  });

  it("scrolls right when item is partially cut off at the right edge", () => {
    expect(
      calculateHorizontalScrollTarget({
        itemLeft: 290,
        itemWidth: 128,
        scrollLeft: 0,
        clientWidth: 375,
        padding: 12,
      }),
    ).toBe(55);
  });

  it("scrolls left when item is partially cut off at the left edge", () => {
    expect(
      calculateHorizontalScrollTarget({
        itemLeft: 40,
        itemWidth: 128,
        scrollLeft: 100,
        clientWidth: 375,
        padding: 12,
      }),
    ).toBe(28);
  });

  it("clamps scrollLeft to 0 for the first item", () => {
    expect(
      calculateHorizontalScrollTarget({
        itemLeft: 8,
        itemWidth: 128,
        scrollLeft: 20,
        clientWidth: 375,
        padding: 12,
      }),
    ).toBe(0);
  });

  it("aligns the start of an item wider than the container", () => {
    expect(
      calculateHorizontalScrollTarget({
        itemLeft: 200,
        itemWidth: 420,
        scrollLeft: 0,
        clientWidth: 375,
        padding: 12,
      }),
    ).toBe(188);
  });
});
