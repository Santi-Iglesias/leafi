import { describe, expect, it } from "vitest";
import {
  detectBrowserLocale,
  detectLocaleFromLanguages,
  FALLBACK_DETECTED_LOCALE,
  matchSupportedLocale,
  resolveLocale,
} from "@/lib/i18n/detectLocale";

describe("matchSupportedLocale", () => {
  it("matches Spanish and English tags across regions, scripts, underscores, and casing", () => {
    expect(matchSupportedLocale("es")).toBe("es");
    expect(matchSupportedLocale("es-AR")).toBe("es");
    expect(matchSupportedLocale("es-419")).toBe("es");
    expect(matchSupportedLocale("ES_mx")).toBe("es");
    expect(matchSupportedLocale("  es-Latn-UY  ")).toBe("es");
    expect(matchSupportedLocale("en")).toBe("en");
    expect(matchSupportedLocale("en-US")).toBe("en");
    expect(matchSupportedLocale("EN_gb")).toBe("en");
  });

  it("rejects unsupported languages, false-prefix codes, and blank values", () => {
    expect(matchSupportedLocale("fr-FR")).toBeNull();
    expect(matchSupportedLocale("pt-BR")).toBeNull();
    expect(matchSupportedLocale("de")).toBeNull();
    expect(matchSupportedLocale("est")).toBeNull();
    expect(matchSupportedLocale("est-EE")).toBeNull();
    expect(matchSupportedLocale("eng")).toBeNull();
    expect(matchSupportedLocale("")).toBeNull();
    expect(matchSupportedLocale("   ")).toBeNull();
    expect(matchSupportedLocale(null)).toBeNull();
    expect(matchSupportedLocale(undefined)).toBeNull();
  });
});

describe("detectLocaleFromLanguages", () => {
  it("picks the first supported language in navigator.languages order", () => {
    expect(detectLocaleFromLanguages(["es-AR", "en-US"])).toBe("es");
    expect(detectLocaleFromLanguages(["en-US", "es-AR"])).toBe("en");
    expect(detectLocaleFromLanguages(["fr-FR", "pt-BR", "es-ES", "en-US"])).toBe(
      "es",
    );
    expect(detectLocaleFromLanguages(["ja-JP", "en-GB", "es-MX"])).toBe("en");
  });

  it("falls back to English when no language is Spanish or English", () => {
    expect(FALLBACK_DETECTED_LOCALE).toBe("en");
    expect(detectLocaleFromLanguages(["fr-FR", "de-DE", "pt-BR"])).toBe("en");
    expect(detectLocaleFromLanguages(["", "   ", "zh-CN"])).toBe("en");
    expect(detectLocaleFromLanguages(["fr-FR"], "es-AR")).toBe("en");
  });

  it("uses fallbackLanguage when languages is missing or empty, else English", () => {
    expect(detectLocaleFromLanguages([], "es-AR")).toBe("es");
    expect(detectLocaleFromLanguages(undefined, "es-MX")).toBe("es");
    expect(detectLocaleFromLanguages(null, "en-GB")).toBe("en");
    expect(detectLocaleFromLanguages([], "fr-FR")).toBe("en");
    expect(detectLocaleFromLanguages([], undefined)).toBe("en");
    expect(detectLocaleFromLanguages(undefined, undefined)).toBe("en");
  });
});

describe("detectBrowserLocale", () => {
  it("reads languages from the navigator-like object and handles null safely", () => {
    expect(detectBrowserLocale({ languages: ["es-AR", "en-US"] })).toBe("es");
    expect(detectBrowserLocale({ languages: ["fr", "en-CA"] })).toBe("en");
    expect(detectBrowserLocale({ languages: ["ja"] })).toBe("en");
    expect(detectBrowserLocale({ languages: [], language: "es-ES" })).toBe("es");
    expect(detectBrowserLocale(null)).toBe("en");
  });
});

describe("resolveLocale", () => {
  it("always prefers a manually stored locale over browser languages", () => {
    expect(resolveLocale("es", { languages: ["en-US"] })).toBe("es");
    expect(resolveLocale("en", { languages: ["es-AR"] })).toBe("en");
  });

  it("uses browser detection when no locale has been stored", () => {
    expect(resolveLocale(null, { languages: ["es-AR", "en-US"] })).toBe("es");
    expect(resolveLocale(null, { languages: ["en-GB", "es-AR"] })).toBe("en");
    expect(resolveLocale(null, { languages: ["fr-FR", "de-DE"] })).toBe("en");
  });
});
