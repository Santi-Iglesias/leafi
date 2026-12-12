import type { Locale } from "@/lib/i18n/dictionaries";
import {
  MAX_WORDS,
  type FetchLike,
  type PhraseApiErrorCode,
  type PhraseMetrics,
} from "@/lib/phraseServer";

export const PHRASE_API_ENDPOINT = "/api/phrase";

export interface PhraseAvailability {
  available: boolean;
  model: string | null;
}

export type PhraseClientErrorCode =
  | "offline"
  | "not_configured"
  | "rate_limited"
  | "invalid_input"
  | "too_many_words"
  | "malformed_response"
  | "timeout"
  | "service_error"
  | "network_error"
  | "aborted";

export type PhraseRequestResult =
  | {
      ok: true;
      options: string[];
      language: Locale;
      metrics: PhraseMetrics;
    }
  | {
      ok: false;
      error: PhraseClientErrorCode;
      retryAfterSeconds?: number;
    };

export interface CheckAvailabilityOptions {
  fetchImpl?: FetchLike;
  signal?: AbortSignal;
}

export interface RequestPhraseOptions {
  fetchImpl?: FetchLike;
  signal?: AbortSignal;
  isOnline?: boolean;
}

let cachedAvailability: PhraseAvailability | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function getCachedPhraseAvailability(): PhraseAvailability | null {
  return cachedAvailability;
}

export function resetCachedPhraseAvailability(): void {
  cachedAvailability = null;
}

export async function checkPhraseAvailability(
  options: CheckAvailabilityOptions = {},
): Promise<PhraseAvailability> {
  const fetchImpl = options.fetchImpl ?? fetch;

  try {
    const response = await fetchImpl(PHRASE_API_ENDPOINT, {
      method: "GET",
      cache: "no-store",
      signal: options.signal,
    });
    if (!response.ok) {
      return { available: false, model: null };
    }

    const data: unknown = await response.json();
    if (!isRecord(data) || data.available !== true) {
      return { available: false, model: null };
    }

    const model =
      typeof data.model === "string" && data.model.trim().length > 0
        ? data.model.trim()
        : null;
    const result: PhraseAvailability = { available: true, model };
    cachedAvailability = result;
    return result;
  } catch {
    return { available: false, model: null };
  }
}

function mapApiError(
  status: number,
  apiError: unknown,
): PhraseClientErrorCode {
  switch (apiError as PhraseApiErrorCode | undefined) {
    case "not_configured":
      return "not_configured";
    case "rate_limited":
      return "rate_limited";
    case "invalid_input":
    case "body_too_large":
      return "invalid_input";
    case "malformed_response":
      return "malformed_response";
    case "upstream_timeout":
      return "timeout";
    case "upstream_error":
    case "forbidden_origin":
      return "service_error";
    default:
      if (status === 429) {
        return "rate_limited";
      }
      if (status === 504) {
        return "timeout";
      }
      if (status === 503) {
        return "not_configured";
      }
      if (status === 400 || status === 413) {
        return "invalid_input";
      }
      return "service_error";
  }
}

function parseMetrics(raw: unknown): PhraseMetrics | null {
  if (!isRecord(raw)) {
    return null;
  }
  const model = typeof raw.model === "string" ? raw.model.trim() : "";
  const latencyMs = raw.latencyMs;
  const tokensPerSecond = raw.tokensPerSecond;

  if (
    !model ||
    typeof latencyMs !== "number" ||
    !Number.isFinite(latencyMs) ||
    latencyMs < 0
  ) {
    return null;
  }

  if (
    tokensPerSecond !== null &&
    (typeof tokensPerSecond !== "number" ||
      !Number.isFinite(tokensPerSecond) ||
      tokensPerSecond < 0)
  ) {
    return null;
  }

  return {
    model,
    latencyMs: Math.round(latencyMs),
    tokensPerSecond,
  };
}

export async function requestPhraseOptions(
  words: readonly string[],
  language: Locale,
  options: RequestPhraseOptions = {},
): Promise<PhraseRequestResult> {
  const online =
    options.isOnline ??
    (typeof navigator !== "undefined" ? navigator.onLine : true);
  if (!online) {
    return { ok: false, error: "offline" };
  }

  const cleanedWords = words.map((word) => word.trim()).filter(Boolean);
  if (cleanedWords.length === 0) {
    return { ok: false, error: "invalid_input" };
  }
  if (cleanedWords.length > MAX_WORDS) {
    return { ok: false, error: "too_many_words" };
  }

  const fetchImpl = options.fetchImpl ?? fetch;

  let response: Response;
  try {
    response = await fetchImpl(PHRASE_API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        words: cleanedWords,
        language,
      }),
      cache: "no-store",
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return { ok: false, error: "aborted" };
    }
    if (error instanceof Error && error.name === "AbortError") {
      return { ok: false, error: "aborted" };
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return { ok: false, error: "offline" };
    }
    return { ok: false, error: "network_error" };
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    return {
      ok: false,
      error: response.ok ? "malformed_response" : mapApiError(response.status, undefined),
    };
  }

  if (!response.ok) {
    const apiError = isRecord(data) ? data.error : undefined;
    const retryAfter =
      isRecord(data) &&
      typeof data.retryAfterSeconds === "number" &&
      Number.isFinite(data.retryAfterSeconds) &&
      data.retryAfterSeconds > 0
        ? Math.ceil(data.retryAfterSeconds)
        : undefined;
    return {
      ok: false,
      error: mapApiError(response.status, apiError),
      retryAfterSeconds: retryAfter,
    };
  }

  if (!isRecord(data) || !Array.isArray(data.options)) {
    return { ok: false, error: "malformed_response" };
  }

  const validOptions = data.options.filter(
    (entry): entry is string =>
      typeof entry === "string" && entry.trim().length > 0,
  );
  const metrics = parseMetrics(data.metrics);
  if (validOptions.length === 0 || !metrics) {
    return { ok: false, error: "malformed_response" };
  }

  const responseLanguage: Locale =
    data.language === "es" || data.language === "en" ? data.language : language;

  return {
    ok: true,
    options: validOptions.slice(0, 3),
    language: responseLanguage,
    metrics,
  };
}

export function formatPhraseMetrics(
  metrics: PhraseMetrics,
  units: { ms: string; tokensPerSecond: string },
): string {
  const parts = [metrics.model, `${metrics.latencyMs} ${units.ms}`];
  if (metrics.tokensPerSecond !== null) {
    parts.push(`${metrics.tokensPerSecond} ${units.tokensPerSecond}`);
  }
  return parts.join(" · ");
}
