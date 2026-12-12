import { describe, expect, it } from "vitest";
import { getDocumentTitle, normalizeRoutePathname } from "@/lib/documentTitle";

describe("normalizeRoutePathname", () => {
  it("normalizes root, trailing slashes, html extensions, and query/hash suffixes", () => {
    expect(normalizeRoutePathname(null)).toBe("/");
    expect(normalizeRoutePathname(undefined)).toBe("/");
    expect(normalizeRoutePathname("")).toBe("/");
    expect(normalizeRoutePathname("/")).toBe("/");
    expect(normalizeRoutePathname("/index.html")).toBe("/");
    expect(normalizeRoutePathname("/voz/")).toBe("/voz");
    expect(normalizeRoutePathname("/voz.html")).toBe("/voz");
    expect(normalizeRoutePathname("/voz/index.html")).toBe("/voz");
    expect(normalizeRoutePathname("/p#eyJ2IjoxfQ")).toBe("/p");
    expect(normalizeRoutePathname("/ajustes?x=1")).toBe("/ajustes");
  });
});

describe("getDocumentTitle", () => {
  it("returns localized titles in Spanish for every route and unknown paths", () => {
    expect(getDocumentTitle("/", "es")).toBe(
      "Leafi — Tu forma de comunicarte importa.",
    );
    expect(getDocumentTitle("/voz", "es")).toBe("Mi voz — Leafi");
    expect(getDocumentTitle("/pasaporte", "es")).toBe(
      "Mi forma de comunicarme — Leafi",
    );
    expect(getDocumentTitle("/p", "es")).toBe(
      "Pasaporte de comunicación — Leafi",
    );
    expect(getDocumentTitle("/ajustes", "es")).toBe("Ajustes — Leafi");
    expect(getDocumentTitle("/404", "es")).toBe(
      "Página no encontrada — Leafi",
    );
    expect(getDocumentTitle("/ruta-inexistente", "es")).toBe(
      "Página no encontrada — Leafi",
    );
  });

  it("returns localized titles in English for every route and unknown paths", () => {
    expect(getDocumentTitle("/", "en")).toBe(
      "Leafi — Your way of communicating matters.",
    );
    expect(getDocumentTitle("/voz", "en")).toBe("My voice — Leafi");
    expect(getDocumentTitle("/pasaporte", "en")).toBe(
      "How I communicate — Leafi",
    );
    expect(getDocumentTitle("/p", "en")).toBe(
      "Communication passport — Leafi",
    );
    expect(getDocumentTitle("/ajustes", "en")).toBe("Settings — Leafi");
    expect(getDocumentTitle("/404", "en")).toBe("Page not found — Leafi");
    expect(getDocumentTitle("/unknown-path", "en")).toBe(
      "Page not found — Leafi",
    );
  });
});
