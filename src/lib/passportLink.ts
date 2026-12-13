import {
  createEmptyPassport,
  hasAnyPassportContent,
  PASSPORT_FIELD_LIMITS,
  PASSPORT_FIELDS,
  type PassportData,
  type PassportField,
} from "@/lib/passport";

export const PASSPORT_LINK_VERSION = 1;

const FIELD_TO_COMPACT_KEY: Record<PassportField, string> = {
  name: "n",
  prefer: "p",
  helps: "h",
  avoid: "a",
  yes: "y",
  no: "x",
  dontKnow: "k",
  pause: "s",
  note: "o",
};

const COMPACT_KEY_TO_FIELD: Record<string, PassportField> = {
  n: "name",
  p: "prefer",
  h: "helps",
  a: "avoid",
  y: "yes",
  x: "no",
  k: "dontKnow",
  s: "pause",
  o: "note",
};

const BASE64URL_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

const BASE64URL_DECODE_MAP: Record<string, number> = (() => {
  const map: Record<string, number> = {};
  for (let i = 0; i < BASE64URL_ALPHABET.length; i += 1) {
    const char = BASE64URL_ALPHABET[i];
    if (char !== undefined) {
      map[char] = i;
    }
  }
  return map;
})();

export type DecodePassportErrorReason =
  | "missing"
  | "invalid_encoding"
  | "invalid_json"
  | "unsupported_version"
  | "invalid_field"
  | "field_too_long"
  | "empty";

export type DecodePassportResult =
  | { ok: true; passport: PassportData }
  | { ok: false; reason: DecodePassportErrorReason };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function encodeBase64Url(bytes: Uint8Array): string {
  let output = "";

  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i] ?? 0;
    const hasB1 = i + 1 < bytes.length;
    const hasB2 = i + 2 < bytes.length;
    const b1 = hasB1 ? (bytes[i + 1] ?? 0) : 0;
    const b2 = hasB2 ? (bytes[i + 2] ?? 0) : 0;

    const c0 = b0 >>> 2;
    const c1 = ((b0 & 0x03) << 4) | (b1 >>> 4);
    const c2 = ((b1 & 0x0f) << 2) | (b2 >>> 6);
    const c3 = b2 & 0x3f;

    output += (BASE64URL_ALPHABET[c0] ?? "") + (BASE64URL_ALPHABET[c1] ?? "");
    if (hasB1) {
      output += BASE64URL_ALPHABET[c2] ?? "";
    }
    if (hasB2) {
      output += BASE64URL_ALPHABET[c3] ?? "";
    }
  }

  return output;
}

export function decodeBase64Url(input: string): Uint8Array | null {
  if (input.length === 0 || input.length % 4 === 1) {
    return null;
  }

  const outputLength = Math.floor((input.length * 3) / 4);
  const bytes = new Uint8Array(outputLength);
  let byteIndex = 0;

  for (let i = 0; i < input.length; i += 4) {
    const char0 = input[i];
    const char1 = input[i + 1];
    const char2 = input[i + 2];
    const char3 = input[i + 3];

    if (char0 === undefined || char1 === undefined) {
      return null;
    }

    const v0 = BASE64URL_DECODE_MAP[char0];
    const v1 = BASE64URL_DECODE_MAP[char1];
    if (v0 === undefined || v1 === undefined) {
      return null;
    }

    let v2 = 0;
    if (char2 !== undefined) {
      const mapped = BASE64URL_DECODE_MAP[char2];
      if (mapped === undefined) {
        return null;
      }
      v2 = mapped;
    }

    let v3 = 0;
    if (char3 !== undefined) {
      const mapped = BASE64URL_DECODE_MAP[char3];
      if (mapped === undefined) {
        return null;
      }
      v3 = mapped;
    }

    bytes[byteIndex] = (v0 << 2) | (v1 >>> 4);
    byteIndex += 1;

    if (char2 !== undefined) {
      bytes[byteIndex] = ((v1 & 0x0f) << 4) | (v2 >>> 2);
      byteIndex += 1;
    }

    if (char3 !== undefined) {
      bytes[byteIndex] = ((v2 & 0x03) << 6) | v3;
      byteIndex += 1;
    }
  }

  return bytes;
}

export function encodePassportPayload(passport: PassportData): string | null {
  const compact: Record<string, string | number> = {
    v: PASSPORT_LINK_VERSION,
  };
  let hasField = false;

  for (const field of PASSPORT_FIELDS) {
    const trimmed = passport[field].trim();
    if (trimmed.length === 0) {
      continue;
    }
    if (trimmed.length > PASSPORT_FIELD_LIMITS[field]) {
      return null;
    }
    compact[FIELD_TO_COMPACT_KEY[field]] = trimmed;
    hasField = true;
  }

  if (!hasField) {
    return null;
  }

  const json = JSON.stringify(compact);
  const utf8Bytes = new TextEncoder().encode(json);
  return encodeBase64Url(utf8Bytes);
}

export function buildPassportUrl(
  passport: PassportData,
  origin: string,
): string | null {
  const encoded = encodePassportPayload(passport);
  if (!encoded) {
    return null;
  }
  const normalizedOrigin = origin.replace(/\/+$/, "");
  return `${normalizedOrigin}/p#${encoded}`;
}

export function decodePassportFromHash(hash: string): DecodePassportResult {
  const payload = hash.startsWith("#") ? hash.slice(1) : hash;
  if (payload.trim().length === 0) {
    return { ok: false, reason: "missing" };
  }

  const bytes = decodeBase64Url(payload);
  if (!bytes) {
    return { ok: false, reason: "invalid_encoding" };
  }

  let jsonText: string;
  try {
    jsonText = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return { ok: false, reason: "invalid_encoding" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, reason: "invalid_json" };
  }

  if (!isRecord(parsed) || !("v" in parsed)) {
    return { ok: false, reason: "invalid_json" };
  }

  if (parsed.v !== PASSPORT_LINK_VERSION) {
    return { ok: false, reason: "unsupported_version" };
  }

  const passport = createEmptyPassport();

  for (const [key, value] of Object.entries(parsed)) {
    if (key === "v") {
      continue;
    }

    const field = COMPACT_KEY_TO_FIELD[key];
    if (!field) {
      return { ok: false, reason: "invalid_field" };
    }

    if (typeof value !== "string") {
      return { ok: false, reason: "invalid_field" };
    }

    if (value.length > PASSPORT_FIELD_LIMITS[field]) {
      return { ok: false, reason: "field_too_long" };
    }

    passport[field] = value.trim();
  }

  if (!hasAnyPassportContent(passport)) {
    return { ok: false, reason: "empty" };
  }

  return { ok: true, passport };
}
