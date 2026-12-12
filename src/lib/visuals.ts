import type { PhraseId } from "@/lib/phrases";
import type { BuiltinWordId, CategoryId } from "@/lib/vocabulary";

export type SoftTone =
  | "sage"
  | "peach"
  | "sky"
  | "butter"
  | "lavender"
  | "rose"
  | "mint"
  | "sand";

export const SOFT_TONE_CLASSES: Record<SoftTone, string> = {
  sage: "leafi-tone-sage",
  peach: "leafi-tone-peach",
  sky: "leafi-tone-sky",
  butter: "leafi-tone-butter",
  lavender: "leafi-tone-lavender",
  rose: "leafi-tone-rose",
  mint: "leafi-tone-mint",
  sand: "leafi-tone-sand",
};

export type PhraseIconId =
  | "help"
  | "pain"
  | "notUnderstood"
  | "moreTime"
  | "cold"
  | "hot"
  | "uncomfortable"
  | "question";

export type PhraseArtworkSpec =
  | { kind: "symbol"; symbolId: string }
  | { kind: "icon"; iconId: PhraseIconId };

export interface PhraseVisual {
  tone: SoftTone;
  artwork: PhraseArtworkSpec;
}

export const PHRASE_VISUALS: Record<PhraseId, PhraseVisual> = {
  help: {
    tone: "peach",
    artwork: { kind: "icon", iconId: "help" },
  },
  pain: {
    tone: "rose",
    artwork: { kind: "icon", iconId: "pain" },
  },
  bathroom: {
    tone: "sky",
    artwork: { kind: "symbol", symbolId: "toilet" },
  },
  thirsty: {
    tone: "sky",
    artwork: { kind: "symbol", symbolId: "drink" },
  },
  notUnderstood: {
    tone: "lavender",
    artwork: { kind: "icon", iconId: "notUnderstood" },
  },
  moreTime: {
    tone: "butter",
    artwork: { kind: "icon", iconId: "moreTime" },
  },
  cold: {
    tone: "sky",
    artwork: { kind: "icon", iconId: "cold" },
  },
  hot: {
    tone: "peach",
    artwork: { kind: "icon", iconId: "hot" },
  },
  uncomfortable: {
    tone: "peach",
    artwork: { kind: "icon", iconId: "uncomfortable" },
  },
  rest: {
    tone: "sage",
    artwork: { kind: "symbol", symbolId: "rest" },
  },
  question: {
    tone: "lavender",
    artwork: { kind: "icon", iconId: "question" },
  },
};

export type CategoryIconId = "basics" | "own";

export type CategoryArtworkSpec =
  | { kind: "symbol"; symbolId: string }
  | { kind: "icon"; iconId: CategoryIconId };

export interface CategoryVisual {
  tone: SoftTone;
  artwork: CategoryArtworkSpec;
}

export const CATEGORY_VISUALS: Record<CategoryId, CategoryVisual> = {
  basics: {
    tone: "sage",
    artwork: { kind: "icon", iconId: "basics" },
  },
  needs: {
    tone: "butter",
    artwork: { kind: "symbol", symbolId: "food" },
  },
  emotions: {
    tone: "peach",
    artwork: { kind: "symbol", symbolId: "happy" },
  },
  people: {
    tone: "lavender",
    artwork: { kind: "symbol", symbolId: "family" },
  },
  activities: {
    tone: "mint",
    artwork: { kind: "symbol", symbolId: "play" },
  },
  health: {
    tone: "rose",
    artwork: { kind: "symbol", symbolId: "medicine" },
  },
  places: {
    tone: "sky",
    artwork: { kind: "symbol", symbolId: "house" },
  },
  own: {
    tone: "sand",
    artwork: { kind: "icon", iconId: "own" },
  },
};

export type BasicsWordId =
  | "want"
  | "dontWant"
  | "yes"
  | "no"
  | "more"
  | "please"
  | "thankYou"
  | "iFeel";

const BASICS_WORD_ID_SET: ReadonlySet<string> = new Set<BasicsWordId>([
  "want",
  "dontWant",
  "yes",
  "no",
  "more",
  "please",
  "thankYou",
  "iFeel",
]);

export function isBasicsWordId(id: BuiltinWordId): id is BasicsWordId {
  return BASICS_WORD_ID_SET.has(id);
}
