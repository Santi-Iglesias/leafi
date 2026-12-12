import { describe, expect, it } from "vitest";
import {
  buildPainPhrase,
  EXTRA_PHRASE_IDS,
  getPhraseText,
  PHRASE_IDS,
  PRIMARY_PHRASE_IDS,
} from "@/lib/phrases";

describe("PHRASE_IDS", () => {
  it("splits the 11 phrases into 6 primary and 5 extra without overlap", () => {
    expect(PRIMARY_PHRASE_IDS).toEqual([
      "help",
      "pain",
      "bathroom",
      "thirsty",
      "notUnderstood",
      "moreTime",
    ]);
    expect(EXTRA_PHRASE_IDS).toEqual([
      "cold",
      "hot",
      "uncomfortable",
      "rest",
      "question",
    ]);
    expect(PHRASE_IDS).toEqual([...PRIMARY_PHRASE_IDS, ...EXTRA_PHRASE_IDS]);
    expect(new Set(PHRASE_IDS).size).toBe(11);
  });
});

describe("buildPainPhrase", () => {
  it("returns the base pain phrase when no intensity is chosen", () => {
    expect(buildPainPhrase("es")).toBe("Tengo dolor");
    expect(buildPainPhrase("es", null)).toBe("Tengo dolor");
    expect(buildPainPhrase("en")).toBe("I am in pain");
    expect(buildPainPhrase("en", null)).toBe("I am in pain");
  });

  it("builds natural Spanish pain phrases for each intensity", () => {
    expect(buildPainPhrase("es", "mild")).toBe("Tengo un poco de dolor");
    expect(buildPainPhrase("es", "moderate")).toBe("Tengo bastante dolor");
    expect(buildPainPhrase("es", "severe")).toBe("Tengo mucho dolor");
  });

  it("builds natural English pain phrases for each intensity", () => {
    expect(buildPainPhrase("en", "mild")).toBe("I am in a little pain");
    expect(buildPainPhrase("en", "moderate")).toBe(
      "I am in quite a lot of pain",
    );
    expect(buildPainPhrase("en", "severe")).toBe("I am in a lot of pain");
  });
});

describe("getPhraseText", () => {
  it("applies pain intensity only to the pain phrase", () => {
    expect(getPhraseText("es", "pain", "severe")).toBe("Tengo mucho dolor");
    expect(getPhraseText("en", "pain", "mild")).toBe("I am in a little pain");
    expect(getPhraseText("es", "help", "severe")).toBe("Necesito ayuda");
    expect(getPhraseText("en", "bathroom", "moderate")).toBe(
      "I need to use the bathroom",
    );
  });
});
