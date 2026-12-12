"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { detectBrowserLocale, resolveLocale } from "./detectLocale";
import {
  DEFAULT_LOCALE,
  dictionaries,
  type Dictionary,
  type Locale,
} from "./dictionaries";
import {
  getNextLocale,
  readStoredLocale,
  writeStoredLocale,
} from "./storage";

interface LocaleContextValue {
  locale: Locale;
  dictionary: Dictionary;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  resetLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  // Initialize with the default locale so static HTML and first client render match.
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = readStoredLocale();
    const initialLocale = resolveLocale(stored);
    setLocaleState(initialLocale);
    document.documentElement.lang = initialLocale;
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }
    document.documentElement.lang = locale;
  }, [locale, isLoaded]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    writeStoredLocale(next);
  }, []);

  const toggleLocale = useCallback(() => {
    const next = getNextLocale(locale);
    setLocale(next);
  }, [locale, setLocale]);

  const resetLocale = useCallback(() => {
    const detected = detectBrowserLocale();
    setLocaleState(detected);
    if (typeof document !== "undefined") {
      document.documentElement.lang = detected;
    }
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dictionary: dictionaries[locale],
      setLocale,
      toggleLocale,
      resetLocale,
    }),
    [locale, setLocale, toggleLocale, resetLocale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return context;
}
