import { describe, expect, it } from "vitest";
import {
  BUILTIN_WORD_IDS,
  CATEGORY_IDS,
  getWordsByCategory,
  isBuiltinWordId,
  VOCABULARY_WORDS,
} from "@/lib/vocabulary";
import {
  addCustomWord,
  appendBuiltinWord,
  appendCustomWord,
  clearMessage,
  deleteCustomWord,
  formatMessage,
  MAX_CUSTOM_WORD_LENGTH,
  removeLastToken,
  removeTokenAt,
  updateCustomWord,
  type CustomWord,
  type MessageToken,
} from "@/lib/voiceBoard";

describe("vocabulary", () => {
  it("defines all categories in order ending with own", () => {
    expect(CATEGORY_IDS).toEqual([
      "basics",
      "needs",
      "emotions",
      "people",
      "activities",
      "health",
      "places",
      "own",
    ]);
  });

  it("assigns no pictograms to basics and matching symbol IDs to other categories", () => {
    const basics = getWordsByCategory("basics");
    expect(basics).toHaveLength(8);
    expect(basics.every((word) => word.symbolId === null)).toBe(true);

    const nonBasics = VOCABULARY_WORDS.filter(
      (word) => word.category !== "basics",
    );
    expect(nonBasics.length).toBe(BUILTIN_WORD_IDS.length - 8);
    expect(nonBasics.every((word) => word.symbolId === word.id)).toBe(true);
  });

  it("validates built-in word IDs", () => {
    expect(isBuiltinWordId("want")).toBe(true);
    expect(isBuiltinWordId("stomachache")).toBe(true);
    expect(isBuiltinWordId("unknown")).toBe(false);
    expect(isBuiltinWordId(123)).toBe(false);
  });
});

describe("message builder", () => {
  it("builds a message in exact order and formats without adding or completing words", () => {
    let tokens: MessageToken[] = [];
    tokens = appendBuiltinWord(tokens, "want");
    tokens = appendBuiltinWord(tokens, "drink");
    tokens = appendCustomWord(tokens, "  mate   caliente  ");
    tokens = appendBuiltinWord(tokens, "please");

    expect(formatMessage(tokens, "es")).toBe(
      "Quiero tomar algo mate caliente Por favor",
    );
    expect(formatMessage(tokens, "en")).toBe(
      "I want drink mate caliente Please",
    );
  });

  it("keeps built-in references translatable and custom text intact when switching locale", () => {
    let tokens: MessageToken[] = [];
    tokens = appendBuiltinWord(tokens, "iFeel");
    tokens = appendBuiltinWord(tokens, "sad");
    tokens = appendCustomWord(tokens, "Luna");

    expect(formatMessage(tokens, "es")).toBe("Me siento triste Luna");
    expect(formatMessage(tokens, "en")).toBe("I feel sad Luna");
  });

  it("removes the last token and handles empty messages safely", () => {
    let tokens: MessageToken[] = [];
    tokens = appendBuiltinWord(tokens, "want");
    tokens = appendBuiltinWord(tokens, "food");

    tokens = removeLastToken(tokens);
    expect(formatMessage(tokens, "es")).toBe("Quiero");

    tokens = removeLastToken(tokens);
    expect(tokens).toEqual([]);
    expect(removeLastToken(tokens)).toEqual([]);
  });

  it("removes an individual word at a given index without altering other words", () => {
    let tokens: MessageToken[] = [];
    tokens = appendBuiltinWord(tokens, "want");
    tokens = appendBuiltinWord(tokens, "food");
    tokens = appendBuiltinWord(tokens, "please");

    const updated = removeTokenAt(tokens, 1);
    expect(formatMessage(updated, "es")).toBe("Quiero Por favor");
    expect(removeTokenAt(updated, -1)).toEqual(updated);
    expect(removeTokenAt(updated, 99)).toEqual(updated);
  });

  it("clears the entire message", () => {
    expect(clearMessage()).toEqual([]);
  });

  it("ignores empty or oversized custom words when appending", () => {
    const start: MessageToken[] = [{ type: "builtin", id: "yes" }];
    expect(appendCustomWord(start, "   ")).toEqual(start);
    expect(
      appendCustomWord(start, "a".repeat(MAX_CUSTOM_WORD_LENGTH + 1)),
    ).toEqual(start);
  });
});

describe("custom words", () => {
  it("adds, trims, edits, and deletes custom words within 40 characters", () => {
    let words: CustomWord[] = [];

    const added = addCustomWord(words, "  mi   mate  ", "w1");
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    words = added.words;
    expect(words).toEqual([{ id: "w1", text: "mi mate" }]);

    const updated = updateCustomWord(words, "w1", "mate amargo");
    expect(updated.ok).toBe(true);
    if (!updated.ok) return;
    words = updated.words;
    expect(words).toEqual([{ id: "w1", text: "mate amargo" }]);

    words = deleteCustomWord(words, "w1");
    expect(words).toEqual([]);
  });

  it("rejects empty, over-limit, and duplicate custom words", () => {
    const existing: CustomWord[] = [{ id: "w1", text: "Mate" }];

    expect(addCustomWord(existing, "   ")).toEqual({
      ok: false,
      reason: "empty",
    });
    expect(
      addCustomWord(existing, "x".repeat(MAX_CUSTOM_WORD_LENGTH + 1)),
    ).toEqual({
      ok: false,
      reason: "too_long",
    });
    expect(addCustomWord(existing, "  mate ")).toEqual({
      ok: false,
      reason: "duplicate",
    });
  });

  it("allows editing a word with same text/casing but rejects conflicting with another word", () => {
    const existing: CustomWord[] = [
      { id: "w1", text: "Mate" },
      { id: "w2", text: "Café" },
    ];

    const sameSelf = updateCustomWord(existing, "w1", "mate");
    expect(sameSelf.ok).toBe(true);

    const conflict = updateCustomWord(existing, "w1", "café");
    expect(conflict).toEqual({ ok: false, reason: "duplicate" });

    const missing = updateCustomWord(existing, "w999", "agua");
    expect(missing).toEqual({ ok: false, reason: "not_found" });
  });
});
