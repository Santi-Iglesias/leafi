import { describe, expect, it } from "vitest";
import {
  buildSwManifest,
  CACHE_PREFIX,
  computeCacheVersion,
  normalizeRelativePath,
  renderServiceWorker,
  toPrecacheUrl,
} from "./sw-manifest.mjs";

describe("normalizeRelativePath", () => {
  it("normalizes Windows separators and leading or trailing slashes", () => {
    expect(normalizeRelativePath("_next\\static\\chunks\\app.js")).toBe(
      "_next/static/chunks/app.js",
    );
    expect(normalizeRelativePath("./voz.html")).toBe("voz.html");
    expect(normalizeRelativePath("/symbols/food.svg")).toBe("symbols/food.svg");
  });
});

describe("toPrecacheUrl", () => {
  it("maps exported HTML pages to clean hosting URLs", () => {
    expect(toPrecacheUrl("index.html")).toBe("/");
    expect(toPrecacheUrl("voz.html")).toBe("/voz");
    expect(toPrecacheUrl("pasaporte.html")).toBe("/pasaporte");
    expect(toPrecacheUrl("p.html")).toBe("/p");
    expect(toPrecacheUrl("ajustes.html")).toBe("/ajustes");
    expect(toPrecacheUrl("voz/index.html")).toBe("/voz");
  });

  it("includes Next assets, RSC txt files, symbols, icons, and manifest", () => {
    expect(toPrecacheUrl("_next/static/chunks/abc123.js")).toBe(
      "/_next/static/chunks/abc123.js",
    );
    expect(toPrecacheUrl("_next\\static\\chunks\\styles.css")).toBe(
      "/_next/static/chunks/styles.css",
    );
    expect(toPrecacheUrl("index.txt")).toBe("/index.txt");
    expect(toPrecacheUrl("voz.txt")).toBe("/voz.txt");
    expect(toPrecacheUrl("__next._tree.txt")).toBe("/__next._tree.txt");
    expect(toPrecacheUrl("voz/__next.voz.__PAGE__.txt")).toBe(
      "/voz/__next.voz.__PAGE__.txt",
    );
    expect(toPrecacheUrl("voz\\__next.voz\\__PAGE__.txt")).toBe(
      "/voz/__next.voz/__PAGE__.txt",
    );
    expect(toPrecacheUrl("symbols/food.svg")).toBe("/symbols/food.svg");
    expect(toPrecacheUrl("icons/icon-192.png")).toBe("/icons/icon-192.png");
    expect(toPrecacheUrl("icons/apple-touch-icon.png")).toBe(
      "/icons/apple-touch-icon.png",
    );
    expect(toPrecacheUrl("manifest.webmanifest")).toBe("/manifest.webmanifest");
  });

  it("excludes sw.js, error pages, internal not-found files, source maps, and hidden files", () => {
    expect(toPrecacheUrl("sw.js")).toBeNull();
    expect(toPrecacheUrl("404.html")).toBeNull();
    expect(toPrecacheUrl("404.txt")).toBeNull();
    expect(toPrecacheUrl("404/index.html")).toBeNull();
    expect(toPrecacheUrl("404/__next.404.__PAGE__.txt")).toBeNull();
    expect(toPrecacheUrl("500.html")).toBeNull();
    expect(toPrecacheUrl("500.txt")).toBeNull();
    expect(toPrecacheUrl("_not-found.html")).toBeNull();
    expect(toPrecacheUrl("_not-found.txt")).toBeNull();
    expect(toPrecacheUrl("_not-found/index.html")).toBeNull();
    expect(toPrecacheUrl("_not-found/__next._not-found.__PAGE__.txt")).toBeNull();
    expect(toPrecacheUrl("_next/static/chunks/app.js.map")).toBeNull();
    expect(toPrecacheUrl(".DS_Store")).toBeNull();
    expect(toPrecacheUrl("icons/.DS_Store")).toBeNull();
    expect(toPrecacheUrl("Thumbs.db")).toBeNull();
    expect(toPrecacheUrl("api/phrase.html")).toBeNull();
    expect(toPrecacheUrl("api/phrase.txt")).toBeNull();
    expect(toPrecacheUrl("random.pdf")).toBeNull();
  });
});

describe("buildSwManifest", () => {
  it("filters, deduplicates, sorts deterministically, and derives version from content", () => {
    const filesA = [
      { relativePath: "voz.html", content: "<html>voz</html>" },
      { relativePath: "index.html", content: "<html>home</html>" },
      { relativePath: "p.html", content: "<html>passport</html>" },
      { relativePath: "sw.js", content: "// old sw" },
      { relativePath: "404.html", content: "<html>404</html>" },
      { relativePath: "_not-found.txt", content: "not found" },
      { relativePath: "voz.txt", content: "rsc-voz" },
      { relativePath: "symbols/food.svg", content: "<svg/>" },
      { relativePath: "icons/icon.svg", content: "<svg/>" },
      { relativePath: "manifest.webmanifest", content: "{}" },
    ];

    const filesReversed = [...filesA].reverse();

    const manifestA = buildSwManifest(filesA);
    const manifestB = buildSwManifest(filesReversed);

    expect(manifestA.urls).toEqual([
      "/",
      "/icons/icon.svg",
      "/manifest.webmanifest",
      "/p",
      "/symbols/food.svg",
      "/voz",
      "/voz.txt",
    ]);
    expect(manifestA.version).toMatch(/^[0-9a-f]{12}$/);
    expect(manifestA.cacheName).toBe(`${CACHE_PREFIX}${manifestA.version}`);
    expect(manifestB).toEqual(manifestA);
  });

  it("changes the derived version when any cached file content changes", () => {
    const v1 = computeCacheVersion([
      { url: "/", content: "<html>v1</html>" },
      { url: "/voz", content: "<html>voz</html>" },
    ]);
    const v2 = computeCacheVersion([
      { url: "/", content: "<html>v2</html>" },
      { url: "/voz", content: "<html>voz</html>" },
    ]);

    expect(v1).not.toBe(v2);
  });
});

describe("renderServiceWorker", () => {
  it("generates a cache-first same-origin GET service worker without skipWaiting or localStorage", () => {
    const source = renderServiceWorker({
      cacheName: "leafi-cache-0123456789ab",
      urls: ["/", "/p", "/voz", "/voz.txt"],
    });

    expect(source).toContain('"leafi-cache-0123456789ab"');
    expect(source).toContain('"/p"');
    expect(source).toContain('"/voz"');
    expect(source).toContain('"/voz.txt"');
    expect(source).toContain('request.method !== "GET"');
    expect(source).toContain("url.origin !== self.location.origin");
    expect(source).toContain('url.pathname.startsWith("/api/")');
    expect(source).toContain("ignoreSearch: true");
    expect(source).not.toContain("skipWaiting");
    expect(source).not.toContain("localStorage");
  });
});
