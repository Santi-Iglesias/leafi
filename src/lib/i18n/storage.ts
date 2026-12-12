import type { Locale } from "./dictionaries";

export const LOCALE_STORAGE_KEY = "leafi.locale";

export function isLocale(value: unknown): value is Locale {
  return value === "es" || value === "en";
}

export function getNextLocale(current: Locale): Locale {
  return current === "es" ? "en" : "es";
}

export function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const value = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(value) ? value : null;
  } catch {
    // Storage can throw in restricted or private browsing contexts.
    return null;
  }
}

export function writeStoredLocale(locale: Locale): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage errors so language switching keeps working in memory.
  }
}
