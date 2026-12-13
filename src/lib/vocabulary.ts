export const BUILTIN_CATEGORY_IDS = [
  "basics",
  "needs",
  "emotions",
  "people",
  "activities",
  "health",
  "places",
] as const;

export type BuiltinCategoryId = (typeof BUILTIN_CATEGORY_IDS)[number];

export const CATEGORY_IDS = [...BUILTIN_CATEGORY_IDS, "own"] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export const BUILTIN_WORD_IDS = [
  // basics (no pictograms)
  "want",
  "dontWant",
  "yes",
  "no",
  "more",
  "please",
  "thankYou",
  "iFeel",
  // needs
  "food",
  "drink",
  "toilet",
  "sleep",
  "rest",
  "shower",
  "blanket",
  // emotions
  "happy",
  "sad",
  "angry",
  "worried",
  "afraid",
  // people
  "family",
  "mum",
  "dad",
  "nurse",
  "doctor",
  "teacher",
  // activities
  "walk",
  "play",
  "read",
  "music",
  "outside",
  // health
  "medicine",
  "thermometer",
  "headache",
  "stomachache",
  "toothache",
  "glasses",
  "wheelchair",
  // places
  "house",
  "school",
  "shop",
  "park",
] as const;

export type BuiltinWordId = (typeof BUILTIN_WORD_IDS)[number];

export interface BuiltinWord {
  id: BuiltinWordId;
  category: BuiltinCategoryId;
  symbolId: string | null;
}

export const VOCABULARY_WORDS: readonly BuiltinWord[] = [
  // basics
  { id: "want", category: "basics", symbolId: null },
  { id: "dontWant", category: "basics", symbolId: null },
  { id: "yes", category: "basics", symbolId: null },
  { id: "no", category: "basics", symbolId: null },
  { id: "more", category: "basics", symbolId: null },
  { id: "please", category: "basics", symbolId: null },
  { id: "thankYou", category: "basics", symbolId: null },
  { id: "iFeel", category: "basics", symbolId: null },
  // needs
  { id: "food", category: "needs", symbolId: "food" },
  { id: "drink", category: "needs", symbolId: "drink" },
  { id: "toilet", category: "needs", symbolId: "toilet" },
  { id: "sleep", category: "needs", symbolId: "sleep" },
  { id: "rest", category: "needs", symbolId: "rest" },
  { id: "shower", category: "needs", symbolId: "shower" },
  { id: "blanket", category: "needs", symbolId: "blanket" },
  // emotions
  { id: "happy", category: "emotions", symbolId: "happy" },
  { id: "sad", category: "emotions", symbolId: "sad" },
  { id: "angry", category: "emotions", symbolId: "angry" },
  { id: "worried", category: "emotions", symbolId: "worried" },
  { id: "afraid", category: "emotions", symbolId: "afraid" },
  // people
  { id: "family", category: "people", symbolId: "family" },
  { id: "mum", category: "people", symbolId: "mum" },
  { id: "dad", category: "people", symbolId: "dad" },
  { id: "nurse", category: "people", symbolId: "nurse" },
  { id: "doctor", category: "people", symbolId: "doctor" },
  { id: "teacher", category: "people", symbolId: "teacher" },
  // activities
  { id: "walk", category: "activities", symbolId: "walk" },
  { id: "play", category: "activities", symbolId: "play" },
  { id: "read", category: "activities", symbolId: "read" },
  { id: "music", category: "activities", symbolId: "music" },
  { id: "outside", category: "activities", symbolId: "outside" },
  // health
  { id: "medicine", category: "health", symbolId: "medicine" },
  { id: "thermometer", category: "health", symbolId: "thermometer" },
  { id: "headache", category: "health", symbolId: "headache" },
  { id: "stomachache", category: "health", symbolId: "stomachache" },
  { id: "toothache", category: "health", symbolId: "toothache" },
  { id: "glasses", category: "health", symbolId: "glasses" },
  { id: "wheelchair", category: "health", symbolId: "wheelchair" },
  // places
  { id: "house", category: "places", symbolId: "house" },
  { id: "school", category: "places", symbolId: "school" },
  { id: "shop", category: "places", symbolId: "shop" },
  { id: "park", category: "places", symbolId: "park" },
];

const BUILTIN_WORD_ID_SET: ReadonlySet<string> = new Set(BUILTIN_WORD_IDS);

export function isBuiltinWordId(value: unknown): value is BuiltinWordId {
  return typeof value === "string" && BUILTIN_WORD_ID_SET.has(value);
}

export function getWordsByCategory(
  category: BuiltinCategoryId,
): BuiltinWord[] {
  return VOCABULARY_WORDS.filter((word) => word.category === category);
}

export function getSymbolSrc(symbolId: string): string {
  return `/symbols/${symbolId}.svg`;
}
