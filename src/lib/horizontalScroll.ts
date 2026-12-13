export interface HorizontalScrollTargetInput {
  itemLeft: number;
  itemWidth: number;
  scrollLeft: number;
  clientWidth: number;
  padding: number;
}

/**
 * Returns the next scrollLeft needed to show an item plus focus-ring clearance
 * inside a horizontally scrollable container, or null if already visible.
 */
export function calculateHorizontalScrollTarget({
  itemLeft,
  itemWidth,
  scrollLeft,
  clientWidth,
  padding,
}: HorizontalScrollTargetInput): number | null {
  if (clientWidth <= 0) {
    return null;
  }

  const safePadding = Math.max(0, padding);
  const itemRight = itemLeft + itemWidth;
  const viewLeft = scrollLeft;
  const viewRight = scrollLeft + clientWidth;

  if (itemWidth + safePadding * 2 > clientWidth) {
    const startTarget = Math.max(0, itemLeft - safePadding);
    return startTarget === scrollLeft ? null : startTarget;
  }

  if (itemLeft - safePadding < viewLeft) {
    return Math.max(0, itemLeft - safePadding);
  }

  if (itemRight + safePadding > viewRight) {
    return Math.max(0, itemRight + safePadding - clientWidth);
  }

  return null;
}

function getRootFontSizePx(): number {
  if (typeof window === "undefined") {
    return 16;
  }
  const parsed = Number.parseFloat(
    window.getComputedStyle(document.documentElement).fontSize,
  );
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 16;
}

export function scrollChildIntoHorizontalView(
  container: HTMLElement,
  child: HTMLElement,
  paddingRem = 0.75,
): void {
  const paddingPx = Math.ceil(getRootFontSizePx() * paddingRem);
  const nextScrollLeft = calculateHorizontalScrollTarget({
    itemLeft: child.offsetLeft,
    itemWidth: child.offsetWidth,
    scrollLeft: container.scrollLeft,
    clientWidth: container.clientWidth,
    padding: paddingPx,
  });

  if (nextScrollLeft !== null) {
    // Direct assignment avoids smooth scrolling animation per accessibility rules.
    container.scrollLeft = nextScrollLeft;
  }
}
