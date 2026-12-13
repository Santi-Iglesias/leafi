import { isBuiltinWordId } from "@/lib/vocabulary";
import {
  areTokenListsEqual,
  MAX_CUSTOM_WORD_LENGTH,
  normalizeCustomWordText,
  type CustomWord,
  type FavoriteMessage,
  type MessageToken,
} from "@/lib/voiceBoard";

export const VOICE_STORAGE_KEY = "leafi.voice";
export const VOICE_STORAGE_VERSION = 1;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface VoiceState {
  message: MessageToken[];
  favorites: FavoriteMessage[];
  customWords: CustomWord[];
}

interface StoredVoicePayloadV1 {
  version: typeof VOICE_STORAGE_VERSION;
  message: MessageToken[];
  favorites: FavoriteMessage[];
  customWords: CustomWord[];
}

export interface LoadVoiceStateResult {
  state: VoiceState;
  ok: boolean;
  recovered: boolean;
}

export interface SaveVoiceStateResult {
  ok: boolean;
}

export function createEmptyVoiceState(): VoiceState {
  return {
    message: [],
    favorites: [],
    customWords: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseToken(value: unknown): MessageToken | null {
  if (!isRecord(value)) {
    return null;
  }

  if (value.type === "builtin") {
    if (isBuiltinWordId(value.id)) {
      return { type: "builtin", id: value.id };
    }
    return null;
  }

  if (value.type === "custom" && typeof value.text === "string") {
    const normalized = normalizeCustomWordText(value.text);
    if (normalized.length > 0 && normalized.length <= MAX_CUSTOM_WORD_LENGTH) {
      return { type: "custom", text: normalized };
    }
    return null;
  }

  return null;
}

function parseMessageTokens(raw: unknown): {
  tokens: MessageToken[];
  hadInvalid: boolean;
} {
  if (!Array.isArray(raw)) {
    return { tokens: [], hadInvalid: raw !== undefined };
  }

  const tokens: MessageToken[] = [];
  let hadInvalid = false;

  for (const item of raw) {
    const parsed = parseToken(item);
    if (parsed) {
      tokens.push(parsed);
    } else {
      hadInvalid = true;
    }
  }

  return { tokens, hadInvalid };
}

function parseFavorites(raw: unknown): {
  favorites: FavoriteMessage[];
  hadInvalid: boolean;
} {
  if (!Array.isArray(raw)) {
    return { favorites: [], hadInvalid: raw !== undefined };
  }

  const favorites: FavoriteMessage[] = [];
  const seenIds = new Set<string>();
  let hadInvalid = false;

  for (const item of raw) {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      item.id.trim().length === 0 ||
      !Array.isArray(item.tokens) ||
      item.tokens.length === 0
    ) {
      hadInvalid = true;
      continue;
    }

    const id = item.id.trim();
    if (seenIds.has(id)) {
      hadInvalid = true;
      continue;
    }

    // Reject the whole favorite if any token inside it is corrupt so the phrase meaning never changes silently.
    const parsedTokens: MessageToken[] = [];
    let tokenCorrupt = false;
    for (const rawToken of item.tokens) {
      const token = parseToken(rawToken);
      if (!token) {
        tokenCorrupt = true;
        break;
      }
      parsedTokens.push(token);
    }

    if (tokenCorrupt || parsedTokens.length === 0) {
      hadInvalid = true;
      continue;
    }

    const isDuplicateContent = favorites.some((existing) =>
      areTokenListsEqual(existing.tokens, parsedTokens),
    );
    if (isDuplicateContent) {
      hadInvalid = true;
      continue;
    }

    seenIds.add(id);
    favorites.push({ id, tokens: parsedTokens });
  }

  return { favorites, hadInvalid };
}

function parseCustomWords(raw: unknown): {
  customWords: CustomWord[];
  hadInvalid: boolean;
} {
  if (!Array.isArray(raw)) {
    return { customWords: [], hadInvalid: raw !== undefined };
  }

  const customWords: CustomWord[] = [];
  const seenIds = new Set<string>();
  const seenTexts = new Set<string>();
  let hadInvalid = false;

  for (const item of raw) {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      item.id.trim().length === 0 ||
      typeof item.text !== "string"
    ) {
      hadInvalid = true;
      continue;
    }

    const id = item.id.trim();
    const normalized = normalizeCustomWordText(item.text);
    if (
      normalized.length === 0 ||
      normalized.length > MAX_CUSTOM_WORD_LENGTH ||
      seenIds.has(id)
    ) {
      hadInvalid = true;
      continue;
    }

    const textKey = normalized.toLocaleLowerCase();
    if (seenTexts.has(textKey)) {
      hadInvalid = true;
      continue;
    }

    seenIds.add(id);
    seenTexts.add(textKey);
    customWords.push({ id, text: normalized });
  }

  return { customWords, hadInvalid };
}

export function parseVoiceState(raw: string): {
  state: VoiceState;
  recovered: boolean;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { state: createEmptyVoiceState(), recovered: true };
  }

  if (!isRecord(parsed) || parsed.version !== VOICE_STORAGE_VERSION) {
    return { state: createEmptyVoiceState(), recovered: true };
  }

  const messageResult = parseMessageTokens(parsed.message);
  const favoritesResult = parseFavorites(parsed.favorites);
  const customWordsResult = parseCustomWords(parsed.customWords);

  return {
    state: {
      message: messageResult.tokens,
      favorites: favoritesResult.favorites,
      customWords: customWordsResult.customWords,
    },
    recovered:
      messageResult.hadInvalid ||
      favoritesResult.hadInvalid ||
      customWordsResult.hadInvalid,
  };
}

function resolveBrowserStorage(): { storage: StorageLike | null; failed: boolean } {
  if (typeof window === "undefined") {
    return { storage: null, failed: false };
  }

  try {
    return { storage: window.localStorage, failed: false };
  } catch {
    // Accessing window.localStorage itself can throw in restricted contexts.
    return { storage: null, failed: true };
  }
}

export function loadVoiceState(
  storage?: StorageLike | null,
): LoadVoiceStateResult {
  let targetStorage: StorageLike | null;

  if (storage === undefined) {
    const resolved = resolveBrowserStorage();
    if (resolved.failed) {
      return { state: createEmptyVoiceState(), ok: false, recovered: false };
    }
    targetStorage = resolved.storage;
  } else {
    targetStorage = storage;
  }

  if (!targetStorage) {
    return { state: createEmptyVoiceState(), ok: false, recovered: false };
  }

  let raw: string | null;
  try {
    raw = targetStorage.getItem(VOICE_STORAGE_KEY);
  } catch {
    return { state: createEmptyVoiceState(), ok: false, recovered: false };
  }

  if (raw === null) {
    return { state: createEmptyVoiceState(), ok: true, recovered: false };
  }

  const { state, recovered } = parseVoiceState(raw);
  return { state, ok: true, recovered };
}

export function saveVoiceState(
  state: VoiceState,
  storage?: StorageLike | null,
): SaveVoiceStateResult {
  let targetStorage: StorageLike | null;

  if (storage === undefined) {
    const resolved = resolveBrowserStorage();
    if (resolved.failed) {
      return { ok: false };
    }
    targetStorage = resolved.storage;
  } else {
    targetStorage = storage;
  }

  if (!targetStorage) {
    return { ok: false };
  }

  const payload: StoredVoicePayloadV1 = {
    version: VOICE_STORAGE_VERSION,
    message: state.message,
    favorites: state.favorites,
    customWords: state.customWords,
  };

  try {
    targetStorage.setItem(VOICE_STORAGE_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
