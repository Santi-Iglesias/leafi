import { describe, expect, it } from "vitest";
import { buildPainPhrase, getPhraseText, PHRASE_IDS } from "@/lib/phrases";

describe("PHRASE_IDS", () => {
  it("contains all 11 phrases in the required order starting with help", () => {
    expect(PHRASE_IDS).toEqual([
      "help",
      "pain",
      "cold",
      "hot",
      "thirsty",
      "bathroom",
      "uncomfortable",
      "rest",
      "notUnderstood",
      "moreTime",
      "question",
    ]);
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
