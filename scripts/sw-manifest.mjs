import { createHash } from "node:crypto";

export const CACHE_PREFIX = "leafi-cache-";

const EXCLUDED_EXACT_PATHS = new Set([
  "sw.js",
  "404.html",
  "404.txt",
  "500.html",
  "500.txt",
  "404/index.html",
  "500/index.html",
  "_not-found",
  "_not-found.html",
  "_not-found.txt",
  "_global-error",
  "_global-error.html",
  "_global-error.txt",
  "_error",
  "_error.html",
  "_error.txt",
]);

const EXCLUDED_PREFIXES = [
  "api/",
  "404/",
  "500/",
  "_not-found/",
  "_global-error/",
  "_error/",
];

const ROOT_ASSET_FILES = new Set([
  "manifest.webmanifest",
  "manifest.json",
  "favicon.ico",
]);

/**
 * Normalizes a relative path from an export directory to POSIX slashes without leading dots/slashes.
 * @param {string} relativePath
 * @returns {string}
 */
export function normalizeRelativePath(relativePath) {
  return relativePath
    .replace(/\\/g, "/")
    .replace(/^(?:\.\/)+/, "")
    .replace(/^\/+/, "")
    .replace(/\/+$/, "");
}

/**
 * @param {string} normalizedPath
 * @returns {boolean}
 */
export function isExcludedOutPath(normalizedPath) {
  if (!normalizedPath) {
    return true;
  }

  const segments = normalizedPath.split("/");
  for (const segment of segments) {
    if (!segment || segment.startsWith(".") || segment.toLowerCase() === "thumbs.db") {
      return true;
    }
  }

  if (EXCLUDED_EXACT_PATHS.has(normalizedPath)) {
    return true;
  }

  if (EXCLUDED_PREFIXES.some((prefix) => normalizedPath.startsWith(prefix))) {
    return true;
  }

  if (normalizedPath.endsWith(".map")) {
    return true;
  }

  return false;
}

/**
 * @param {string} normalizedPath
 * @returns {string}
 */
function encodeUrlPath(normalizedPath) {
  return normalizedPath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

/**
 * Maps a file inside Next.js `out/` to the clean URL that should be precached,
 * or returns `null` if the file should not be precached.
 * @param {string} relativePath
 * @returns {string | null}
 */
export function toPrecacheUrl(relativePath) {
  const normalized = normalizeRelativePath(relativePath);
  if (isExcludedOutPath(normalized)) {
    return null;
  }

  if (normalized === "index.html") {
    return "/";
  }

  if (normalized.endsWith("/index.html")) {
    const dir = normalized.slice(0, -"/index.html".length);
    return dir ? `/${encodeUrlPath(dir)}` : "/";
  }

  if (normalized.endsWith(".html")) {
    const cleanRoute = normalized.slice(0, -".html".length);
    return cleanRoute ? `/${encodeUrlPath(cleanRoute)}` : "/";
  }

  if (
    normalized.startsWith("_next/") ||
    normalized.endsWith(".txt") ||
    normalized.startsWith("symbols/") ||
    normalized.startsWith("icons/") ||
    ROOT_ASSET_FILES.has(normalized)
  ) {
    return `/${encodeUrlPath(normalized)}`;
  }

  return null;
}

/**
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
function compareCodeUnits(a, b) {
  if (a < b) {
    return -1;
  }
  if (a > b) {
    return 1;
  }
  return 0;
}

/**
 * Computes a deterministic short SHA-256 version string from sorted precache entries.
 * @param {ReadonlyArray<{ url: string; content: string | Uint8Array }>} entries
 * @returns {string}
 */
export function computeCacheVersion(entries) {
  const sorted = [...entries].sort((a, b) => compareCodeUnits(a.url, b.url));
  const hash = createHash("sha256");

  for (const entry of sorted) {
    hash.update(entry.url);
    hash.update("\0");
    hash.update(
      typeof entry.content === "string"
        ? Buffer.from(entry.content, "utf8")
        : entry.content,
    );
    hash.update("\0");
  }

  return hash.digest("hex").slice(0, 12);
}

/**
 * Builds the deterministic precache manifest and content-derived cache name from exported files.
 * @param {ReadonlyArray<{ relativePath: string; content: string | Uint8Array }>} files
 * @returns {{ cacheName: string; version: string; urls: string[] }}
 */
export function buildSwManifest(files) {
  const sortedFiles = [...files].sort((a, b) =>
    compareCodeUnits(
      normalizeRelativePath(a.relativePath),
      normalizeRelativePath(b.relativePath),
    ),
  );

  /** @type {Map<string, string | Uint8Array>} */
  const entriesByUrl = new Map();

  for (const file of sortedFiles) {
    const url = toPrecacheUrl(file.relativePath);
    if (url === null || entriesByUrl.has(url)) {
      continue;
    }
    entriesByUrl.set(url, file.content);
  }

  const entries = [...entriesByUrl.entries()]
    .map(([url, content]) => ({ url, content }))
    .sort((a, b) => compareCodeUnits(a.url, b.url));

  const version = computeCacheVersion(entries);
  const cacheName = `${CACHE_PREFIX}${version}`;
  const urls = entries.map((entry) => entry.url);

  return { cacheName, version, urls };
}

/**
 * Renders the generated service worker script for `out/sw.js`.
 * @param {{ cacheName: string; urls: ReadonlyArray<string> }} options
 * @returns {string}
 */
export function renderServiceWorker({ cacheName, urls }) {
  const serializedPrefix = JSON.stringify(CACHE_PREFIX);
  const serializedCacheName = JSON.stringify(cacheName);
  const serializedUrls = JSON.stringify(urls, null, 2);

  return `// Generated by scripts/build-sw.mjs. Do not edit by hand.
const CACHE_PREFIX = ${serializedPrefix};
const CACHE_NAME = ${serializedCacheName};
const PRECACHE_URLS = ${serializedUrls};

function normalizeNavigationPath(pathname) {
  if (!pathname || pathname === "/" || pathname === "/index.html") {
    return "/";
  }

  let clean = pathname;
  if (clean.endsWith("/index.html")) {
    clean = clean.slice(0, -"/index.html".length) || "/";
  } else if (clean.endsWith(".html")) {
    clean = clean.slice(0, -".html".length) || "/";
  }

  if (clean.length > 1 && clean.endsWith("/")) {
    clean = clean.replace(/\\/+$/, "") || "/";
  }

  return clean;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.all(
        PRECACHE_URLS.map(async (url) => {
          // Bypass the browser HTTP cache when installing a new build version.
          const response = await fetch(url, { cache: "reload" });
          if (!response.ok) {
            throw new Error(\`Failed to precache \${url}: \${response.status}\`);
          }

          // Rewrap redirected responses so navigation requests never fail on hosts that redirect clean URLs.
          const responseToCache = response.redirected
            ? new Response(response.body, {
                status: response.status,
                statusText: response.statusText,
                headers: response.headers,
              })
            : response;

          await cache.put(url, responseToCache);
        }),
      );
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);
  if (
    url.origin !== self.location.origin ||
    url.pathname === "/sw.js" ||
    url.pathname === "/api" ||
    url.pathname.startsWith("/api/")
  ) {
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      // ignoreSearch matches Next RSC payloads with ?_rsc=...; ignoreVary avoids CDN Vary mismatches.
      const cached = await cache.match(request, {
        ignoreSearch: true,
        ignoreVary: true,
      });
      if (cached) {
        return cached;
      }

      if (request.mode === "navigate") {
        const cleanPath = normalizeNavigationPath(url.pathname);
        if (cleanPath !== url.pathname) {
          const cleanCached = await cache.match(cleanPath, {
            ignoreSearch: true,
            ignoreVary: true,
          });
          if (cleanCached) {
            return cleanCached;
          }
        }
      }

      return fetch(request);
    })(),
  );
});
`;
}
