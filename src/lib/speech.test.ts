import { describe, expect, it } from "vitest";
import {
  formatVoiceLabel,
  getDefaultSpeechLang,
  getVoiceId,
  getVoicesForLocale,
  normalizeLangTag,
  selectVoice,
  type SpeechVoiceLike,
} from "@/lib/speech";

function voice(
  lang: string,
  localService = true,
  name = lang,
  voiceURI?: string,
): SpeechVoiceLike {
  return voiceURI ? { lang, localService, name, voiceURI } : { lang, localService, name };
}

describe("normalizeLangTag", () => {
  it("normalizes underscores, case, and whitespace", () => {
    expect(normalizeLangTag("es_AR")).toBe("es-ar");
    expect(normalizeLangTag(" EN_us ")).toBe("en-us");
    expect(normalizeLangTag("es-419")).toBe("es-419");
  });
});

describe("getDefaultSpeechLang", () => {
  it("returns es-AR for Spanish and en-US for English", () => {
    expect(getDefaultSpeechLang("es")).toBe("es-AR");
    expect(getDefaultSpeechLang("en")).toBe("en-US");
  });
});

describe("selectVoice", () => {
  describe("Spanish (es)", () => {
    it("prefers es-AR over Latin American and other Spanish voices", () => {
      const voices = [
        voice("es-ES", true, "Spain"),
        voice("es-MX", true, "Mexico"),
        voice("es-419", true, "LatAm"),
        voice("es-AR", false, "Argentina Remote"),
      ];

      expect(selectVoice(voices, "es")?.name).toBe("Argentina Remote");
    });

    it("accepts underscore language codes like es_AR and es_MX", () => {
      const voices = [
        voice("es_ES", true, "Spain"),
        voice("es_MX", true, "Mexico"),
        voice("es_AR", true, "Argentina"),
      ];

      expect(selectVoice(voices, "es")?.name).toBe("Argentina");
    });

    it("falls back to es-419, es-US, or es-MX before other es variants", () => {
      const with419 = [
        voice("es-ES", true, "Spain"),
        voice("es-419", false, "LatAm"),
      ];
      expect(selectVoice(with419, "es")?.name).toBe("LatAm");

      const withUs = [
        voice("es", true, "Generic"),
        voice("es_US", false, "US Spanish"),
      ];
      expect(selectVoice(withUs, "es")?.name).toBe("US Spanish");

      const withMx = [
        voice("es-ES", true, "Spain"),
        voice("es-MX", false, "Mexico"),
      ];
      expect(selectVoice(withMx, "es")?.name).toBe("Mexico");
    });

    it("falls back to any Spanish voice when no preferred region exists", () => {
      const voices = [
        voice("en-US", true, "English"),
        voice("es-ES", false, "Spain"),
      ];

      expect(selectVoice(voices, "es")?.name).toBe("Spain");
    });

    it("prefers localService voices when language priority ties", () => {
      const arTie = [
        voice("es-AR", false, "AR Remote"),
        voice("es_AR", true, "AR Local"),
      ];
      expect(selectVoice(arTie, "es")?.name).toBe("AR Local");

      const latamTie = [
        voice("es-419", false, "LatAm Remote"),
        voice("es-MX", true, "MX Local"),
      ];
      expect(selectVoice(latamTie, "es")?.name).toBe("MX Local");

      const genericTie = [
        voice("es-ES", false, "ES Remote"),
        voice("es-CL", true, "CL Local"),
      ];
      expect(selectVoice(genericTie, "es")?.name).toBe("CL Local");
    });

    it("returns null when no Spanish voices are available", () => {
      expect(selectVoice([], "es")).toBeNull();
      expect(selectVoice([voice("en-US"), voice("fr-FR")], "es")).toBeNull();
    });
  });

  describe("English (en)", () => {
    it("prefers en-US (including en_US) over other English voices", () => {
      const voices = [
        voice("en-GB", true, "UK"),
        voice("en", true, "Generic"),
        voice("en_US", false, "US Remote"),
      ];

      expect(selectVoice(voices, "en")?.name).toBe("US Remote");
    });

    it("falls back to any English voice when en-US is unavailable", () => {
      const voices = [
        voice("es-AR", true, "Spanish"),
        voice("en-GB", false, "UK"),
      ];

      expect(selectVoice(voices, "en")?.name).toBe("UK");
    });

    it("prefers localService voices when English priority ties", () => {
      const usTie = [
        voice("en-US", false, "US Remote"),
        voice("en_US", true, "US Local"),
      ];
      expect(selectVoice(usTie, "en")?.name).toBe("US Local");

      const otherTie = [
        voice("en-GB", false, "UK Remote"),
        voice("en-AU", true, "AU Local"),
      ];
      expect(selectVoice(otherTie, "en")?.name).toBe("AU Local");
    });

    it("returns null when no English voices are available", () => {
      expect(selectVoice([], "en")).toBeNull();
      expect(selectVoice([voice("es-AR"), voice("pt-BR")], "en")).toBeNull();
    });
  });

  describe("preferred voice selection (saved, missing, automatic)", () => {
    const mixedVoices = [
      voice("es-AR", true, "Elena", "uri-es-ar-elena"),
      voice("es-ES", false, "Lucía", "uri-es-es-lucia"),
      voice("es-MX", true, "Paulina", "uri-es-mx-paulina"),
      voice("en-US", true, "Samantha", "uri-en-us-samantha"),
      voice("en-GB", false, "Daniel", "uri-en-gb-daniel"),
    ];

    it("uses the saved voice when it exists on the device for the current locale", () => {
      expect(selectVoice(mixedVoices, "es", "uri-es-es-lucia")?.name).toBe(
        "Lucía",
      );
      expect(selectVoice(mixedVoices, "en", "uri-en-gb-daniel")?.name).toBe(
        "Daniel",
      );
    });

    it("falls back to automatic selection when the saved voice is missing", () => {
      expect(
        selectVoice(mixedVoices, "es", "uri-deleted-voice")?.name,
      ).toBe("Elena");
      expect(
        selectVoice(mixedVoices, "en", "uri-deleted-voice")?.name,
      ).toBe("Samantha");
    });

    it("ignores a saved voice that belongs to another locale and uses automatic selection", () => {
      expect(
        selectVoice(mixedVoices, "es", "uri-en-us-samantha")?.name,
      ).toBe("Elena");
      expect(
        selectVoice(mixedVoices, "en", "uri-es-ar-elena")?.name,
      ).toBe("Samantha");
    });

    it("uses automatic selection when preferred voice is null, undefined, or blank", () => {
      expect(selectVoice(mixedVoices, "es", null)?.name).toBe("Elena");
      expect(selectVoice(mixedVoices, "es", undefined)?.name).toBe("Elena");
      expect(selectVoice(mixedVoices, "es", "   ")?.name).toBe("Elena");
      expect(selectVoice(mixedVoices, "en", null)?.name).toBe("Samantha");
    });
  });
});

describe("getVoiceId, formatVoiceLabel, and getVoicesForLocale", () => {
  it("uses voiceURI when present, falling back to name and normalized lang", () => {
    expect(getVoiceId(voice("es-AR", true, "Elena", "uri-elena"))).toBe(
      "uri-elena",
    );
    expect(getVoiceId(voice("es-AR", true, "Elena"))).toBe("Elena");
    expect(getVoiceId({ lang: "es_AR", localService: true })).toBe("es-ar");
  });

  it("formats readable voice labels with language tags", () => {
    expect(formatVoiceLabel(voice("es_AR", true, "Elena"))).toBe(
      "Elena (es-AR)",
    );
    expect(formatVoiceLabel(voice("en-US", true, "English en-US"))).toBe(
      "English en-US",
    );
  });

  it("filters voices for the locale, deduplicates IDs, and sorts preferred local voices first", () => {
    const voices = [
      voice("en-US", true, "Samantha", "uri-en"),
      voice("es-ES", false, "Lucía", "uri-es-es"),
      voice("es-AR", false, "Elena Remote", "uri-elena"),
      voice("es-AR", true, "Elena Local", "uri-elena"),
      voice("es-MX", true, "Paulina", "uri-es-mx"),
    ];

    const spanish = getVoicesForLocale(voices, "es");
    expect(spanish.map((item) => item.name)).toEqual([
      "Elena Local",
      "Paulina",
      "Lucía",
    ]);
  });
});
