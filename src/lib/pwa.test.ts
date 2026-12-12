import { describe, expect, it } from "vitest";
import {
  deriveInstallState,
  isIosDevice,
  isStandaloneDisplayMode,
  shouldRegisterServiceWorker,
} from "@/lib/pwa";

describe("shouldRegisterServiceWorker", () => {
  it("registers only in production", () => {
    expect(shouldRegisterServiceWorker("production")).toBe(true);
    expect(shouldRegisterServiceWorker("development")).toBe(false);
    expect(shouldRegisterServiceWorker("test")).toBe(false);
    expect(shouldRegisterServiceWorker(undefined)).toBe(false);
  });
});

describe("isIosDevice", () => {
  it("detects iPhone, iPad, iPod, and touch MacIntel iPadOS", () => {
    expect(
      isIosDevice(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15",
      ),
    ).toBe(true);
    expect(
      isIosDevice("Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)"),
    ).toBe(true);
    expect(
      isIosDevice(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        "MacIntel",
        5,
      ),
    ).toBe(true);
  });

  it("returns false for Android and desktop browsers", () => {
    expect(
      isIosDevice(
        "Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36",
      ),
    ).toBe(false);
    expect(
      isIosDevice(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        "MacIntel",
        0,
      ),
    ).toBe(false);
  });
});

describe("isStandaloneDisplayMode", () => {
  it("detects display-mode standalone and iOS navigator.standalone", () => {
    expect(
      isStandaloneDisplayMode({
        matchMedia: () => ({ matches: true }),
      }),
    ).toBe(true);
    expect(
      isStandaloneDisplayMode({
        navigator: { standalone: true },
        matchMedia: () => ({ matches: false }),
      }),
    ).toBe(true);
    expect(
      isStandaloneDisplayMode({
        navigator: { standalone: false },
        matchMedia: () => ({ matches: false }),
      }),
    ).toBe(false);
    expect(isStandaloneDisplayMode(null)).toBe(false);
  });
});

describe("deriveInstallState", () => {
  it("prioritizes installed, then native prompt, then iOS instructions, then unavailable", () => {
    expect(
      deriveInstallState({
        isInstalled: true,
        hasInstallPrompt: true,
        isIos: true,
      }),
    ).toBe("installed");
    expect(
      deriveInstallState({
        isInstalled: false,
        hasInstallPrompt: true,
        isIos: false,
      }),
    ).toBe("prompt");
    expect(
      deriveInstallState({
        isInstalled: false,
        hasInstallPrompt: false,
        isIos: true,
      }),
    ).toBe("ios");
    expect(
      deriveInstallState({
        isInstalled: false,
        hasInstallPrompt: false,
        isIos: false,
      }),
    ).toBe("unavailable");
  });
});
