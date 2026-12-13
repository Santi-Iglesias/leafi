import { describe, expect, it } from "vitest";
import {
  createEmptyPassport,
  PASSPORT_FIELD_LIMITS,
  type PassportData,
} from "@/lib/passport";
import { buildPassportUrl, decodePassportFromHash } from "@/lib/passportLink";
import {
  generateQrCode,
  QR_COMFORTABLE_M_MAX_LENGTH,
  QR_QUIET_ZONE_MODULES,
} from "@/lib/qr";

function buildMaxLengthUnicodeText(limit: number): string {
  const tokens = ["Ñandú ", "áéíóú ", "🌿", "😊", "👋", "ü "];
  let result = "";
  let index = 0;

  while (result.length < limit) {
    const token = tokens[index % tokens.length] ?? "ñ";
    index += 1;
    if (result.length + token.length <= limit) {
      result += token;
    } else {
      result += "ñ".repeat(limit - result.length);
    }
  }

  return result;
}

describe("qr", () => {
  it("uses error correction M for compact links and adds a 4-module quiet zone", () => {
    const shortPassport: PassportData = {
      ...createEmptyPassport(),
      name: "Sofi",
      prefer: "Frases cortas",
    };

    const url = buildPassportUrl(shortPassport, "https://leafi.vercel.app");
    expect(url).not.toBeNull();
    expect((url as string).length).toBeLessThanOrEqual(
      QR_COMFORTABLE_M_MAX_LENGTH,
    );

    const result = generateQrCode(url as string);
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.qr.errorCorrectionLevel).toBe("M");
    expect(result.qr.quietZone).toBe(QR_QUIET_ZONE_MODULES);
    expect(result.qr.totalSize).toBe(
      result.qr.moduleCount + QR_QUIET_ZONE_MODULES * 2,
    );
    expect(result.qr.pathData.startsWith("M")).toBe(true);
    expect(result.qr.modules.length).toBe(result.qr.moduleCount);
  });

  it("generates a QR code with all fields at maximum length containing emojis and accents", () => {
    const maxPassport: PassportData = {
      name: buildMaxLengthUnicodeText(PASSPORT_FIELD_LIMITS.name),
      prefer: buildMaxLengthUnicodeText(PASSPORT_FIELD_LIMITS.prefer),
      helps: buildMaxLengthUnicodeText(PASSPORT_FIELD_LIMITS.helps),
      avoid: buildMaxLengthUnicodeText(PASSPORT_FIELD_LIMITS.avoid),
      yes: buildMaxLengthUnicodeText(PASSPORT_FIELD_LIMITS.yes),
      no: buildMaxLengthUnicodeText(PASSPORT_FIELD_LIMITS.no),
      dontKnow: buildMaxLengthUnicodeText(PASSPORT_FIELD_LIMITS.dontKnow),
      pause: buildMaxLengthUnicodeText(PASSPORT_FIELD_LIMITS.pause),
      note: buildMaxLengthUnicodeText(PASSPORT_FIELD_LIMITS.note),
    };

    expect(maxPassport.name.length).toBe(PASSPORT_FIELD_LIMITS.name);
    expect(maxPassport.prefer.length).toBe(PASSPORT_FIELD_LIMITS.prefer);

    const url = buildPassportUrl(maxPassport, "https://leafi.vercel.app");
    expect(url).not.toBeNull();
    expect((url as string).length).toBeGreaterThan(QR_COMFORTABLE_M_MAX_LENGTH);

    const hash = (url as string).slice("https://leafi.vercel.app/p".length);
    const decoded = decodePassportFromHash(hash);
    expect(decoded.ok).toBe(true);

    const result = generateQrCode(url as string);
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.qr.errorCorrectionLevel).toBe("L");
    expect(result.qr.quietZone).toBe(4);
    expect(result.qr.moduleCount).toBeGreaterThan(0);
    expect(result.qr.pathData.length).toBeGreaterThan(0);
  });

  it("generates a QR code even when every field is maxed out with emojis and ñ", () => {
    const densePassport: PassportData = {
      name: "🌿".repeat(19) + "ññ",
      prefer: "😊".repeat(69) + "ññ",
      helps: "👍".repeat(69) + "áé",
      avoid: "🛑".repeat(69) + "íó",
      yes: "🌿".repeat(19) + "úü",
      no: "😊".repeat(19) + "ññ",
      dontKnow: "🤷".repeat(19) + "áé",
      pause: "👋".repeat(19) + "íó",
      note: "🌿".repeat(69) + "úñ",
    };

    expect(densePassport.name.length).toBe(PASSPORT_FIELD_LIMITS.name);
    expect(densePassport.prefer.length).toBe(PASSPORT_FIELD_LIMITS.prefer);
    expect(densePassport.helps.length).toBe(PASSPORT_FIELD_LIMITS.helps);
    expect(densePassport.avoid.length).toBe(PASSPORT_FIELD_LIMITS.avoid);
    expect(densePassport.yes.length).toBe(PASSPORT_FIELD_LIMITS.yes);
    expect(densePassport.no.length).toBe(PASSPORT_FIELD_LIMITS.no);
    expect(densePassport.dontKnow.length).toBe(PASSPORT_FIELD_LIMITS.dontKnow);
    expect(densePassport.pause.length).toBe(PASSPORT_FIELD_LIMITS.pause);
    expect(densePassport.note.length).toBe(PASSPORT_FIELD_LIMITS.note);

    const url = buildPassportUrl(densePassport, "https://leafi.vercel.app");
    expect(url).not.toBeNull();

    const result = generateQrCode(url as string);
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.qr.errorCorrectionLevel).toBe("L");
    expect(result.qr.moduleCount).toBeGreaterThan(0);
  });

  it("returns empty error for empty input", () => {
    expect(generateQrCode("")).toEqual({ ok: false, reason: "empty" });
  });
});
