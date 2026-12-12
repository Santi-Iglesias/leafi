import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  checkPhraseAvailability,
  formatPhraseMetrics,
  getCachedPhraseAvailability,
  requestPhraseOptions,
  resetCachedPhraseAvailability,
} from "@/lib/phraseClient";
import type { FetchLike } from "@/lib/phraseServer";

describe("phraseClient", () => {
  beforeEach(() => {
    resetCachedPhraseAvailability();
  });

  it("checks availability and caches positive result", async () => {
    const fetchMock = vi.fn<FetchLike>().mockResolvedValue(
      new Response(
        JSON.stringify({
          available: true,
          model: "meta-llama/Llama-3.3-70B-Instruct",
        }),
        { status: 200 },
      ),
    );

    const result = await checkPhraseAvailability({ fetchImpl: fetchMock });
    expect(result).toEqual({
      available: true,
      model: "meta-llama/Llama-3.3-70B-Instruct",
    });
    expect(getCachedPhraseAvailability()).toEqual(result);
  });

  it("returns available false safely on unconfigured or network failure", async () => {
    const unavailableFetch = vi.fn<FetchLike>().mockResolvedValue(
      new Response(JSON.stringify({ available: false, model: null }), {
        status: 200,
      }),
    );
    expect(
      await checkPhraseAvailability({ fetchImpl: unavailableFetch }),
    ).toEqual({ available: false, model: null });

    const failingFetch = vi
      .fn<FetchLike>()
      .mockRejectedValue(new TypeError("Failed to fetch"));
    expect(await checkPhraseAvailability({ fetchImpl: failingFetch })).toEqual({
      available: false,
      model: null,
    });
  });

  it("returns offline immediately when offline without calling fetch", async () => {
    const fetchMock = vi.fn<FetchLike>();
    const result = await requestPhraseOptions(["Quiero", "agua"], "es", {
      fetchImpl: fetchMock,
      isOnline: false,
    });

    expect(result).toEqual({ ok: false, error: "offline" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects too many words client-side without calling fetch", async () => {
    const fetchMock = vi.fn<FetchLike>();
    const words = Array.from({ length: 13 }, (_, index) => `w${index}`);
    const result = await requestPhraseOptions(words, "es", {
      fetchImpl: fetchMock,
      isOnline: true,
    });

    expect(result).toEqual({ ok: false, error: "too_many_words" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("parses options and real metrics on success and maps server errors", async () => {
    const okFetch = vi.fn<FetchLike>().mockResolvedValue(
      new Response(
        JSON.stringify({
          options: ["Quiero comer."],
          language: "es",
          metrics: {
            model: "test-model",
            latencyMs: 312,
            tokensPerSecond: 42.5,
          },
        }),
        { status: 200 },
      ),
    );

    const okResult = await requestPhraseOptions(["Quiero", "comer"], "es", {
      fetchImpl: okFetch,
      isOnline: true,
    });
    expect(okResult).toEqual({
      ok: true,
      options: ["Quiero comer."],
      language: "es",
      metrics: {
        model: "test-model",
        latencyMs: 312,
        tokensPerSecond: 42.5,
      },
    });

    const rateLimitedFetch = vi.fn<FetchLike>().mockResolvedValue(
      new Response(
        JSON.stringify({ error: "rate_limited", retryAfterSeconds: 25 }),
        { status: 429 },
      ),
    );
    const rateLimitedResult = await requestPhraseOptions(["Quiero"], "es", {
      fetchImpl: rateLimitedFetch,
      isOnline: true,
    });
    expect(rateLimitedResult).toEqual({
      ok: false,
      error: "rate_limited",
      retryAfterSeconds: 25,
    });
  });

  it("formats metrics label with and without tokensPerSecond", () => {
    expect(
      formatPhraseMetrics(
        { model: "model-a", latencyMs: 420, tokensPerSecond: 64.2 },
        { ms: "ms", tokensPerSecond: "tok/s" },
      ),
    ).toBe("model-a · 420 ms · 64.2 tok/s");

    expect(
      formatPhraseMetrics(
        { model: "model-a", latencyMs: 420, tokensPerSecond: null },
        { ms: "ms", tokensPerSecond: "tok/s" },
      ),
    ).toBe("model-a · 420 ms");
  });
});
