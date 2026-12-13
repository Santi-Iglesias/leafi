import { describe, expect, it } from "vitest";
import {
  createEmptyPassport,
  PASSPORT_FIELD_LIMITS,
  type PassportData,
} from "@/lib/passport";
import {
  buildPassportUrl,
  decodeBase64Url,
  decodePassportFromHash,
  encodeBase64Url,
  encodePassportPayload,
  PASSPORT_LINK_VERSION,
} from "@/lib/passportLink";

function encodeJsonToHash(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  return `#${encodeBase64Url(bytes)}`;
}

describe("passportLink", () => {
  it("round-trips Spanish accents, ñ, and emojis through a share URL", () => {
    const passport: PassportData = {
      name: "Sofía Ñandú 🌿",
      prefer: "Hablame despacio, con frases cortas y sin gritar 😊",
      helps: "Escribime opciones o dejame señalar 👍",
      avoid: "No me apures ni hables por mí ⚠️",
      yes: "Asiento con la cabeza ✅",
      no: "Muevo la mano ❌",
      dontKnow: "Levanto los hombros 🤷",
      pause: "Palma abierta ✋",
      note: "Uso este teléfono con mi familia 👨‍👩‍👧‍👦 ¡Gracias!",
    };

    const url = buildPassportUrl(passport, "https://leafi.example/");
    expect(url).not.toBeNull();
    expect(url?.startsWith("https://leafi.example/p#")).toBe(true);

    const hash = (url as string).slice("https://leafi.example/p".length);
    const decoded = decodePassportFromHash(hash);
    expect(decoded).toEqual({ ok: true, passport });
  });

  it("omits empty and whitespace-only fields from the encoded JSON", () => {
    const passport: PassportData = {
      ...createEmptyPassport(),
      name: "  Mateo  ",
      avoid: "  No me apures  ",
      note: "   ",
    };

    const encoded = encodePassportPayload(passport);
    expect(encoded).not.toBeNull();

    const rawBytes = decodeBase64Url(encoded as string);
    expect(rawBytes).not.toBeNull();

    const parsed = JSON.parse(new TextDecoder().decode(rawBytes as Uint8Array));
    expect(parsed).toEqual({
      v: PASSPORT_LINK_VERSION,
      n: "Mateo",
      a: "No me apures",
    });

    expect(decodePassportFromHash(`#${encoded}`)).toEqual({
      ok: true,
      passport: {
        ...createEmptyPassport(),
        name: "Mateo",
        avoid: "No me apures",
      },
    });
  });

  it("returns null when encoding an empty passport or over-length field", () => {
    expect(encodePassportPayload(createEmptyPassport())).toBeNull();
    expect(
      encodePassportPayload({
        ...createEmptyPassport(),
        name: "a".repeat(PASSPORT_FIELD_LIMITS.name + 1),
      }),
    ).toBeNull();
  });

  it("rejects missing, corrupted base64url, invalid UTF-8, and invalid JSON", () => {
    expect(decodePassportFromHash("")).toEqual({
      ok: false,
      reason: "missing",
    });
    expect(decodePassportFromHash("#")).toEqual({
      ok: false,
      reason: "missing",
    });
    expect(decodePassportFromHash("#not+valid/base64=")).toEqual({
      ok: false,
      reason: "invalid_encoding",
    });
    expect(decodePassportFromHash("#a")).toEqual({
      ok: false,
      reason: "invalid_encoding",
    });

    const invalidUtf8 = encodeBase64Url(new Uint8Array([0xff, 0xfe, 0xfd]));
    expect(decodePassportFromHash(`#${invalidUtf8}`)).toEqual({
      ok: false,
      reason: "invalid_encoding",
    });

    const badJson = encodeBase64Url(new TextEncoder().encode("{broken"));
    expect(decodePassportFromHash(`#${badJson}`)).toEqual({
      ok: false,
      reason: "invalid_json",
    });

    expect(decodePassportFromHash(encodeJsonToHash(["array"]))).toEqual({
      ok: false,
      reason: "invalid_json",
    });
    expect(decodePassportFromHash(encodeJsonToHash({ n: "Sofi" }))).toEqual({
      ok: false,
      reason: "invalid_json",
    });
  });

  it("rejects unknown versions, unknown keys, non-string fields, empty payloads, and over-length fields", () => {
    expect(
      decodePassportFromHash(encodeJsonToHash({ v: 99, n: "Sofi" })),
    ).toEqual({
      ok: false,
      reason: "unsupported_version",
    });

    expect(
      decodePassportFromHash(encodeJsonToHash({ v: "1", n: "Sofi" })),
    ).toEqual({
      ok: false,
      reason: "unsupported_version",
    });

    expect(
      decodePassportFromHash(
        encodeJsonToHash({ v: PASSPORT_LINK_VERSION, n: "Sofi", extra: "x" }),
      ),
    ).toEqual({
      ok: false,
      reason: "invalid_field",
    });

    expect(
      decodePassportFromHash(
        encodeJsonToHash({ v: PASSPORT_LINK_VERSION, n: 123 }),
      ),
    ).toEqual({
      ok: false,
      reason: "invalid_field",
    });

    expect(
      decodePassportFromHash(
        encodeJsonToHash({
          v: PASSPORT_LINK_VERSION,
          n: "x".repeat(PASSPORT_FIELD_LIMITS.name + 1),
        }),
      ),
    ).toEqual({
      ok: false,
      reason: "field_too_long",
    });

    expect(
      decodePassportFromHash(
        encodeJsonToHash({
          v: PASSPORT_LINK_VERSION,
          p: "x".repeat(PASSPORT_FIELD_LIMITS.prefer + 1),
        }),
      ),
    ).toEqual({
      ok: false,
      reason: "field_too_long",
    });

    expect(
      decodePassportFromHash(encodeJsonToHash({ v: PASSPORT_LINK_VERSION })),
    ).toEqual({
      ok: false,
      reason: "empty",
    });

    expect(
      decodePassportFromHash(
        encodeJsonToHash({ v: PASSPORT_LINK_VERSION, n: "   " }),
      ),
    ).toEqual({
      ok: false,
      reason: "empty",
    });
  });
});
