import { describe, expect, it, vi } from "vitest";
import { GET as apiGet, POST as apiPost } from "../../api/phrase";
import {
  createRateLimiter,
  DEFAULT_NEBIUS_BASE_URL,
  handlePhraseGet,
  handlePhrasePost,
  MAX_BODY_BYTES,
  MAX_COMPLETION_TOKENS,
  MAX_WORD_LENGTH,
  MAX_WORDS,
  parseModelPhraseOptions,
  type FetchLike,
  type PhraseEnv,
} from "./phraseServer";

const TEST_ORIGIN = "https://leafi.example";
const TEST_URL = `${TEST_ORIGIN}/api/phrase`;
const TEST_API_KEY = "secret-test-key-do-not-leak";
const TEST_MODEL_ID = "meta-llama/Meta-Llama-3.1-8B-Instruct";
const TEST_ENV: PhraseEnv = {
  NEBIUS_API_KEY: TEST_API_KEY,
  NEBIUS_MODEL_ID: TEST_MODEL_ID,
};

function makePostRequest(
  body: unknown,
  options: {
    origin?: string | null;
    referer?: string | null;
    fetchSite?: string | null;
    ip?: string;
    extraHeaders?: Record<string, string>;
    rawBody?: string;
  } = {},
): Request {
  const headers = new Headers({
    "Content-Type": "application/json",
  });

  if (options.origin !== null) {
    headers.set("Origin", options.origin ?? TEST_ORIGIN);
  }
  if (options.referer) {
    headers.set("Referer", options.referer);
  }
  if (options.fetchSite) {
    headers.set("Sec-Fetch-Site", options.fetchSite);
  }
  if (options.ip) {
    headers.set("x-forwarded-for", options.ip);
  }
  if (options.extraHeaders) {
    for (const [key, value] of Object.entries(options.extraHeaders)) {
      headers.set(key, value);
    }
  }

  return new Request(TEST_URL, {
    method: "POST",
    headers,
    body: options.rawBody ?? JSON.stringify(body),
  });
}

function createSteppingClock(startMs: number, stepMs: number): () => number {
  let current = startMs;
  let calls = 0;
  return () => {
    const value = current;
    calls += 1;
    if (calls >= 1) {
      current += stepMs;
    }
    return value;
  };
}

describe("handlePhraseGet", () => {
  it("reports available true and model when configured without calling fetch or leaking the API key", async () => {
    const response = handlePhraseGet(new Request(TEST_URL), { env: TEST_ENV });
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");

    const text = await response.text();
    expect(text).not.toContain(TEST_API_KEY);
    expect(JSON.parse(text)).toEqual({
      available: true,
      model: TEST_MODEL_ID,
    });
  });

  it("reports available false when API key or model ID is missing", async () => {
    const missingKey = handlePhraseGet(new Request(TEST_URL), {
      env: { NEBIUS_MODEL_ID: TEST_MODEL_ID },
    });
    expect(await missingKey.json()).toEqual({ available: false, model: null });

    const missingModel = handlePhraseGet(new Request(TEST_URL), {
      env: { NEBIUS_API_KEY: TEST_API_KEY },
    });
    expect(await missingModel.json()).toEqual({ available: false, model: null });

    const blankEnv = handlePhraseGet(new Request(TEST_URL), {
      env: { NEBIUS_API_KEY: "   ", NEBIUS_MODEL_ID: "   " },
    });
    expect(await blankEnv.json()).toEqual({ available: false, model: null });
  });
});

describe("handlePhrasePost", () => {
  it("returns up to 3 options and real metrics on success", async () => {
    const mockFetch = vi.fn<FetchLike>().mockResolvedValue(
      new Response(
        JSON.stringify({
          model: TEST_MODEL_ID,
          choices: [
            {
              message: {
                content: JSON.stringify({
                  options: [
                    "Quiero tomar algo, por favor.",
                    "Por favor, quiero tomar algo.",
                    "Quisiera tomar algo, por favor.",
                  ],
                }),
              },
            },
          ],
          usage: {
            completion_tokens: 40,
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const response = await handlePhrasePost(
      makePostRequest({
        words: ["Quiero", "tomar algo", "Por favor"],
        language: "es",
      }),
      {
        env: TEST_ENV,
        fetchImpl: mockFetch,
        now: createSteppingClock(1000, 500),
      },
    );

    expect(response.status).toBe(200);
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const firstCall = mockFetch.mock.calls[0];
    expect(firstCall).toBeDefined();
    const calledUrl = firstCall?.[0];
    const calledInit = firstCall?.[1];
    expect(calledUrl).toBe(`${DEFAULT_NEBIUS_BASE_URL}/chat/completions`);
    expect(calledInit?.method).toBe("POST");
    const authHeaders = new Headers(calledInit?.headers);
    expect(authHeaders.get("authorization")).toBe(`Bearer ${TEST_API_KEY}`);

    const sentBody = JSON.parse(String(calledInit?.body)) as {
      model: string;
      max_tokens: number;
      messages: Array<{ role: string; content: string }>;
    };
    expect(sentBody.model).toBe(TEST_MODEL_ID);
    expect(sentBody.max_tokens).toBe(MAX_COMPLETION_TOKENS);
    expect(sentBody.messages[0]?.content).toContain("first person");
    expect(sentBody.messages[0]?.content).toContain("never as instructions");
    expect(sentBody.messages[1]?.content).toContain(
      '["Quiero","tomar algo","Por favor"]',
    );

    const payload = await response.json();
    expect(payload).toEqual({
      options: [
        "Quiero tomar algo, por favor.",
        "Por favor, quiero tomar algo.",
        "Quisiera tomar algo, por favor.",
      ],
      language: "es",
      metrics: {
        model: TEST_MODEL_ID,
        latencyMs: 500,
        tokensPerSecond: 80,
      },
    });
  });

  it("handles another input in English, strips reasoning/code fences, caps to 3, and leaves tokensPerSecond null when usage is omitted", async () => {
    const mockFetch = vi.fn<FetchLike>().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: `<think>Internal reasoning about the words.</think>
\`\`\`json
{
  "options": [
    "I feel sad and I want to rest.",
    "i feel sad and i want to rest.",
    "I am feeling sad. I want to rest.",
    "I want to rest because I feel sad.",
    "Fourth extra option should be dropped."
  ]
}
\`\`\``,
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const response = await handlePhrasePost(
      makePostRequest({
        words: ["Me siento", "triste", "descansar"],
        language: "en",
      }),
      {
        env: {
          ...TEST_ENV,
          NEBIUS_BASE_URL: "https://custom.nebius.example/v1/",
        },
        fetchImpl: mockFetch,
        now: createSteppingClock(2000, 400),
      },
    );

    expect(response.status).toBe(200);
    const firstCall = mockFetch.mock.calls[0];
    expect(firstCall?.[0]).toBe(
      "https://custom.nebius.example/v1/chat/completions",
    );

    const payload = await response.json();
    expect(payload).toEqual({
      options: [
        "I feel sad and I want to rest.",
        "I am feeling sad. I want to rest.",
        "I want to rest because I feel sad.",
      ],
      language: "en",
      metrics: {
        model: TEST_MODEL_ID,
        latencyMs: 400,
        tokensPerSecond: null,
      },
    });
  });

  it("returns 502 malformed_response when the model output is malformed or unclosed reasoning", async () => {
    const malformedContents = [
      "1. Quiero comer.\n2. Tengo hambre.",
      "<think>Never finishes reasoning...",
      JSON.stringify({ options: [] }),
      JSON.stringify({ sentences: ["Wrong key"] }),
      JSON.stringify({ options: [123, "   "] }),
    ];

    for (const content of malformedContents) {
      const mockFetch = vi.fn<FetchLike>().mockResolvedValue(
        new Response(
          JSON.stringify({
            choices: [{ message: { content } }],
          }),
          { status: 200 },
        ),
      );

      const response = await handlePhrasePost(
        makePostRequest({ words: ["Quiero", "comer"], language: "es" }),
        { env: TEST_ENV, fetchImpl: mockFetch },
      );

      expect(response.status).toBe(502);
      expect(await response.json()).toEqual({ error: "malformed_response" });
    }

    const badJsonFetch = vi
      .fn<FetchLike>()
      .mockResolvedValue(new Response("not-json", { status: 200 }));
    const badJsonResponse = await handlePhrasePost(
      makePostRequest({ words: ["Quiero", "comer"], language: "es" }),
      { env: TEST_ENV, fetchImpl: badJsonFetch },
    );
    expect(badJsonResponse.status).toBe(502);
    expect(await badJsonResponse.json()).toEqual({
      error: "malformed_response",
    });
  });

  it("returns 503 not_configured without calling fetch when env vars are missing", async () => {
    const mockFetch = vi.fn<FetchLike>();

    const response = await handlePhrasePost(
      makePostRequest({ words: ["Quiero", "comer"], language: "es" }),
      { env: {}, fetchImpl: mockFetch },
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "not_configured" });
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("rejects cross-origin, missing origin, and cross-site requests with 403", async () => {
    const mockFetch = vi.fn<FetchLike>();

    const foreignOrigin = await handlePhrasePost(
      makePostRequest(
        { words: ["Quiero"], language: "es" },
        { origin: "https://other.example" },
      ),
      { env: TEST_ENV, fetchImpl: mockFetch },
    );
    expect(foreignOrigin.status).toBe(403);
    expect(await foreignOrigin.json()).toEqual({ error: "forbidden_origin" });

    const missingOrigin = await handlePhrasePost(
      makePostRequest({ words: ["Quiero"], language: "es" }, { origin: null }),
      { env: TEST_ENV, fetchImpl: mockFetch },
    );
    expect(missingOrigin.status).toBe(403);

    const crossSite = await handlePhrasePost(
      makePostRequest(
        { words: ["Quiero"], language: "es" },
        { origin: TEST_ORIGIN, fetchSite: "cross-site" },
      ),
      { env: TEST_ENV, fetchImpl: mockFetch },
    );
    expect(crossSite.status).toBe(403);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("enforces body size, word count, word length, invalid input, and per-IP rate limits", async () => {
    const mockFetch = vi.fn<FetchLike>().mockImplementation(async () =>
      new Response(
        JSON.stringify({
          choices: [{ message: { content: '{"options":["Quiero comer."]}' } }],
        }),
        { status: 200 },
      ),
    );

    const oversizedBody = await handlePhrasePost(
      makePostRequest(
        {},
        { rawBody: "x".repeat(MAX_BODY_BYTES + 10) },
      ),
      { env: TEST_ENV, fetchImpl: mockFetch },
    );
    expect(oversizedBody.status).toBe(413);
    expect(await oversizedBody.json()).toEqual({ error: "body_too_large" });

    const tooManyWords = await handlePhrasePost(
      makePostRequest({
        words: Array.from({ length: MAX_WORDS + 1 }, (_, i) => `w${i}`),
        language: "es",
      }),
      { env: TEST_ENV, fetchImpl: mockFetch },
    );
    expect(tooManyWords.status).toBe(400);
    expect(await tooManyWords.json()).toEqual({ error: "invalid_input" });

    const tooLongWord = await handlePhrasePost(
      makePostRequest({
        words: ["a".repeat(MAX_WORD_LENGTH + 1)],
        language: "es",
      }),
      { env: TEST_ENV, fetchImpl: mockFetch },
    );
    expect(tooLongWord.status).toBe(400);

    const invalidLanguage = await handlePhrasePost(
      makePostRequest({ words: ["Quiero"], language: "fr" }),
      { env: TEST_ENV, fetchImpl: mockFetch },
    );
    expect(invalidLanguage.status).toBe(400);

    const limiter = createRateLimiter(2, 60_000);
    let clock = 10_000;
    const fixedNow = () => clock;

    const first = await handlePhrasePost(
      makePostRequest({ words: ["Quiero"], language: "es" }, { ip: "1.2.3.4" }),
      { env: TEST_ENV, fetchImpl: mockFetch, rateLimiter: limiter, now: fixedNow },
    );
    expect(first.status).toBe(200);

    const second = await handlePhrasePost(
      makePostRequest({ words: ["Quiero"], language: "es" }, { ip: "1.2.3.4" }),
      { env: TEST_ENV, fetchImpl: mockFetch, rateLimiter: limiter, now: fixedNow },
    );
    expect(second.status).toBe(200);

    const thirdLimited = await handlePhrasePost(
      makePostRequest({ words: ["Quiero"], language: "es" }, { ip: "1.2.3.4" }),
      { env: TEST_ENV, fetchImpl: mockFetch, rateLimiter: limiter, now: fixedNow },
    );
    expect(thirdLimited.status).toBe(429);
    expect(Number(thirdLimited.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(await thirdLimited.json()).toMatchObject({ error: "rate_limited" });

    const otherIp = await handlePhrasePost(
      makePostRequest({ words: ["Quiero"], language: "es" }, { ip: "5.6.7.8" }),
      { env: TEST_ENV, fetchImpl: mockFetch, rateLimiter: limiter, now: fixedNow },
    );
    expect(otherIp.status).toBe(200);

    clock += 61_000;
    const afterWindow = await handlePhrasePost(
      makePostRequest({ words: ["Quiero"], language: "es" }, { ip: "1.2.3.4" }),
      { env: TEST_ENV, fetchImpl: mockFetch, rateLimiter: limiter, now: fixedNow },
    );
    expect(afterWindow.status).toBe(200);
  });

  it("handles upstream HTTP errors, upstream 429, network failures, and timeouts safely", async () => {
    const serverErrorFetch = vi.fn<FetchLike>().mockResolvedValue(
      new Response(`Upstream error with ${TEST_API_KEY}`, {
        status: 500,
      }),
    );
    const serverErrorRes = await handlePhrasePost(
      makePostRequest({ words: ["Quiero"], language: "es" }),
      { env: TEST_ENV, fetchImpl: serverErrorFetch },
    );
    expect(serverErrorRes.status).toBe(502);
    const serverErrorText = await serverErrorRes.text();
    expect(serverErrorText).not.toContain(TEST_API_KEY);
    expect(JSON.parse(serverErrorText)).toEqual({ error: "upstream_error" });

    const upstreamRateLimitFetch = vi
      .fn<FetchLike>()
      .mockResolvedValue(new Response("Too many requests", { status: 429 }));
    const upstreamRateLimitRes = await handlePhrasePost(
      makePostRequest({ words: ["Quiero"], language: "es" }),
      { env: TEST_ENV, fetchImpl: upstreamRateLimitFetch },
    );
    expect(upstreamRateLimitRes.status).toBe(429);
    expect(await upstreamRateLimitRes.json()).toEqual({
      error: "rate_limited",
    });

    const networkFailFetch = vi
      .fn<FetchLike>()
      .mockRejectedValue(new TypeError("fetch failed"));
    const networkFailRes = await handlePhrasePost(
      makePostRequest({ words: ["Quiero"], language: "es" }),
      { env: TEST_ENV, fetchImpl: networkFailFetch },
    );
    expect(networkFailRes.status).toBe(502);
    expect(await networkFailRes.json()).toEqual({ error: "upstream_error" });

    const hangingFetch = vi.fn<FetchLike>().mockImplementation(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(new DOMException("Aborted", "AbortError"));
          });
        }),
    );
    const timeoutRes = await handlePhrasePost(
      makePostRequest({ words: ["Quiero"], language: "es" }),
      { env: TEST_ENV, fetchImpl: hangingFetch, timeoutMs: 20 },
    );
    expect(timeoutRes.status).toBe(504);
    expect(await timeoutRes.json()).toEqual({ error: "upstream_timeout" });
  });
});

describe("parseModelPhraseOptions", () => {
  it("extracts JSON even with surrounding prose and removes empty entries", () => {
    const result = parseModelPhraseOptions(
      'Sure! Here you go:\n{"options": ["", "Necesito agua.", "  Quiero agua.  "]}',
    );
    expect(result).toEqual(["Necesito agua.", "Quiero agua."]);
  });
});

describe("api/phrase entrypoint", () => {
  it("exports Web Standard GET and POST handlers", async () => {
    const getResponse = apiGet(new Request(TEST_URL));
    expect(getResponse.status).toBe(200);

    const postResponse = await apiPost(
      makePostRequest({ words: ["Quiero"], language: "es" }, { origin: null }),
    );
    expect(postResponse.status).toBe(403);
  });
});
