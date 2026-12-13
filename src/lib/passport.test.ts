import { describe, expect, it } from "vitest";
import {
  appendSuggestion,
  canAppendSuggestion,
  createEmptyPassport,
  hasAnyPassportContent,
  PASSPORT_FIELD_LIMITS,
} from "@/lib/passport";

describe("passport", () => {
  it("detects when a passport has any non-whitespace content", () => {
    const empty = createEmptyPassport();
    expect(hasAnyPassportContent(empty)).toBe(false);
    expect(hasAnyPassportContent({ ...empty, name: "   " })).toBe(false);
    expect(hasAnyPassportContent({ ...empty, note: "Hola" })).toBe(true);
  });

  it("appends suggestions cleanly and avoids duplicates or overflow", () => {
    const limit = PASSPORT_FIELD_LIMITS.prefer;

    const first = appendSuggestion("", "Frases cortas", limit);
    expect(first).toEqual({ value: "Frases cortas", added: true });

    const second = appendSuggestion(first.value, "Una pregunta a la vez", limit);
    expect(second).toEqual({
      value: "Frases cortas. Una pregunta a la vez",
      added: true,
    });

    const duplicate = appendSuggestion(second.value, "frases cortas", limit);
    expect(duplicate).toEqual({
      value: second.value,
      added: false,
      reason: "already_present",
    });

    const withPunctuation = appendSuggestion(
      "Frases cortas.",
      "Lenguaje directo",
      limit,
    );
    expect(withPunctuation).toEqual({
      value: "Frases cortas. Lenguaje directo",
      added: true,
    });

    const nearLimit = "a".repeat(limit - 5);
    expect(canAppendSuggestion(nearLimit, "Frases cortas", limit)).toBe(false);
    expect(appendSuggestion(nearLimit, "Frases cortas", limit)).toEqual({
      value: nearLimit,
      added: false,
      reason: "too_long",
    });
  });
});
