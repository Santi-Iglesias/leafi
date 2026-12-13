import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";
import type { BuiltinWordId } from "@/lib/vocabulary";

export const MAX_CUSTOM_WORD_LENGTH = 40;

export type MessageToken =
  | { type: "builtin"; id: BuiltinWordId }
  | { type: "custom"; text: string };

export interface FavoriteMessage {
  id: string;
  tokens: MessageToken[];
}

export interface CustomWord {
  id: string;
  text: string;
}

export type CustomWordErrorReason = "empty" | "too_long" | "duplicate";

export type AddCustomWordResult =
  | { ok: true; words: CustomWord[]; word: CustomWord }
  | { ok: false; reason: CustomWordErrorReason };

export type UpdateCustomWordResult =
  | { ok: true; words: CustomWord[]; word: CustomWord }
  | { ok: false; reason: CustomWordErrorReason | "not_found" };

export type AddFavoriteResult =
  | { ok: true; favorites: FavoriteMessage[]; favorite: FavoriteMessage }
  | { ok: false; reason: "empty" | "duplicate" };

export type UpdateFavoriteResult =
  | { ok: true; favorites: FavoriteMessage[]; favorite: FavoriteMessage }
  | { ok: false; reason: "empty" | "duplicate" | "not_found" };

let fallbackIdCounter = 0;

export function createLocalId(prefix: string): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  fallbackIdCounter += 1;
  return `${prefix}-${Date.now()}-${fallbackIdCounter}`;
}

export function normalizeCustomWordText(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

function normalizeComparisonKey(text: string): string {
  return normalizeCustomWordText(text).toLocaleLowerCase();
}

function cloneToken(token: MessageToken): MessageToken {
  if (token.type === "builtin") {
    return { type: "builtin", id: token.id };
  }
  return { type: "custom", text: token.text };
}

export function cloneTokens(tokens: readonly MessageToken[]): MessageToken[] {
  return tokens.map(cloneToken);
}

export function appendBuiltinWord(
  tokens: readonly MessageToken[],
  id: BuiltinWordId,
): MessageToken[] {
  return [...cloneTokens(tokens), { type: "builtin", id }];
}

export function appendCustomWord(
  tokens: readonly MessageToken[],
  rawText: string,
): MessageToken[] {
  const normalized = normalizeCustomWordText(rawText);
  if (!normalized || normalized.length > MAX_CUSTOM_WORD_LENGTH) {
    return cloneTokens(tokens);
  }
  return [...cloneTokens(tokens), { type: "custom", text: normalized }];
}

export function removeLastToken(
  tokens: readonly MessageToken[],
): MessageToken[] {
  if (tokens.length === 0) {
    return [];
  }
  return cloneTokens(tokens.slice(0, -1));
}

export function removeTokenAt(
  tokens: readonly MessageToken[],
  index: number,
): MessageToken[] {
  if (index < 0 || index >= tokens.length) {
    return cloneTokens(tokens);
  }
  return tokens.filter((_, currentIndex) => currentIndex !== index).map(cloneToken);
}

export function clearMessage(): MessageToken[] {
  return [];
}

export function getTokenText(token: MessageToken, locale: Locale): string {
  if (token.type === "builtin") {
    return dictionaries[locale].voice.words[token.id];
  }
  return token.text;
}

export function formatMessage(
  tokens: readonly MessageToken[],
  locale: Locale,
): string {
  return tokens.map((token) => getTokenText(token, locale)).join(" ");
}

export function areTokensEqual(a: MessageToken, b: MessageToken): boolean {
  if (a.type !== b.type) {
    return false;
  }
  if (a.type === "builtin" && b.type === "builtin") {
    return a.id === b.id;
  }
  if (a.type === "custom" && b.type === "custom") {
    return normalizeComparisonKey(a.text) === normalizeComparisonKey(b.text);
  }
  return false;
}

export function areTokenListsEqual(
  a: readonly MessageToken[],
  b: readonly MessageToken[],
): boolean {
  if (a.length !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i += 1) {
    const tokenA = a[i];
    const tokenB = b[i];
    if (!tokenA || !tokenB) {
      return false;
    }
    if (!areTokensEqual(tokenA, tokenB)) {
      return false;
    }
  }
  return true;
}

export function validateCustomWordText(
  rawText: string,
  existingWords: readonly CustomWord[],
  editingId: string | null = null,
): { ok: true; text: string } | { ok: false; reason: CustomWordErrorReason } {
  const normalized = normalizeCustomWordText(rawText);
  if (!normalized) {
    return { ok: false, reason: "empty" };
  }
  if (normalized.length > MAX_CUSTOM_WORD_LENGTH) {
    return { ok: false, reason: "too_long" };
  }
  const candidateKey = normalizeComparisonKey(normalized);
  const hasDuplicate = existingWords.some(
    (word) =>
      word.id !== editingId && normalizeComparisonKey(word.text) === candidateKey,
  );
  if (hasDuplicate) {
    return { ok: false, reason: "duplicate" };
  }
  return { ok: true, text: normalized };
}

export function addCustomWord(
  words: readonly CustomWord[],
  rawText: string,
  id?: string,
): AddCustomWordResult {
  const validation = validateCustomWordText(rawText, words, null);
  if (!validation.ok) {
    return validation;
  }
  const word: CustomWord = {
    id: id ?? createLocalId("word"),
    text: validation.text,
  };
  return {
    ok: true,
    words: [...words, word],
    word,
  };
}

export function updateCustomWord(
  words: readonly CustomWord[],
  id: string,
  rawText: string,
): UpdateCustomWordResult {
  const targetExists = words.some((word) => word.id === id);
  if (!targetExists) {
    return { ok: false, reason: "not_found" };
  }
  const validation = validateCustomWordText(rawText, words, id);
  if (!validation.ok) {
    return validation;
  }
  const updatedWord: CustomWord = { id, text: validation.text };
  return {
    ok: true,
    words: words.map((word) => (word.id === id ? updatedWord : word)),
    word: updatedWord,
  };
}

export function deleteCustomWord(
  words: readonly CustomWord[],
  id: string,
): CustomWord[] {
  return words.filter((word) => word.id !== id);
}

export function addFavorite(
  favorites: readonly FavoriteMessage[],
  tokens: readonly MessageToken[],
  id?: string,
): AddFavoriteResult {
  if (tokens.length === 0) {
    return { ok: false, reason: "empty" };
  }
  const isDuplicate = favorites.some((favorite) =>
    areTokenListsEqual(favorite.tokens, tokens),
  );
  if (isDuplicate) {
    return { ok: false, reason: "duplicate" };
  }
  const favorite: FavoriteMessage = {
    id: id ?? createLocalId("fav"),
    tokens: cloneTokens(tokens),
  };
  return {
    ok: true,
    favorites: [favorite, ...favorites],
    favorite,
  };
}

export function updateFavorite(
  favorites: readonly FavoriteMessage[],
  id: string,
  tokens: readonly MessageToken[],
): UpdateFavoriteResult {
  if (tokens.length === 0) {
    return { ok: false, reason: "empty" };
  }
  const targetExists = favorites.some((favorite) => favorite.id === id);
  if (!targetExists) {
    return { ok: false, reason: "not_found" };
  }
  const isDuplicate = favorites.some(
    (favorite) =>
      favorite.id !== id && areTokenListsEqual(favorite.tokens, tokens),
  );
  if (isDuplicate) {
    return { ok: false, reason: "duplicate" };
  }
  const updatedFavorite: FavoriteMessage = {
    id,
    tokens: cloneTokens(tokens),
  };
  return {
    ok: true,
    favorites: favorites.map((favorite) =>
      favorite.id === id ? updatedFavorite : favorite,
    ),
    favorite: updatedFavorite,
  };
}

export function deleteFavorite(
  favorites: readonly FavoriteMessage[],
  id: string,
): FavoriteMessage[] {
  return favorites.filter((favorite) => favorite.id !== id);
}
