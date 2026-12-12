"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Locale } from "@/lib/i18n/dictionaries";
import {
  applySettingsToDocument,
  createDefaultSettings,
  normalizeVoiceId,
  type LeafiSettings,
  type SpeechRate,
  type TextSize,
} from "@/lib/settings";
import { loadSettings, saveSettings } from "@/lib/settingsStorage";

interface SettingsContextValue {
  settings: LeafiSettings;
  storageFailed: boolean;
  setTextSize: (textSize: TextSize) => void;
  setHighContrast: (highContrast: boolean) => void;
  setSpeechRate: (speechRate: SpeechRate) => void;
  setVoiceForLocale: (locale: Locale, voiceId: string | null) => void;
  setShowAllPhrases: (showAllPhrases: boolean) => void;
  setPhraseHelperConsent: (phraseHelperConsent: boolean) => void;
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  // Start with defaults so static HTML and first client render match without hydration errors.
  const [settings, setSettings] = useState<LeafiSettings>(
    createDefaultSettings,
  );
  const [storageFailed, setStorageFailed] = useState(false);
  const settingsRef = useRef<LeafiSettings>(settings);

  useEffect(() => {
    const loaded = loadSettings();
    settingsRef.current = loaded.settings;
    setSettings(loaded.settings);
    applySettingsToDocument(loaded.settings);
    if (!loaded.ok) {
      setStorageFailed(true);
    }
  }, []);

  const updateSettings = useCallback(
    (updater: (current: LeafiSettings) => LeafiSettings) => {
      const next = updater(settingsRef.current);
      settingsRef.current = next;
      setSettings(next);
      applySettingsToDocument(next);
      const saved = saveSettings(next);
      if (!saved.ok) {
        setStorageFailed(true);
      }
    },
    [],
  );

  const setTextSize = useCallback(
    (textSize: TextSize) => {
      updateSettings((current) => ({ ...current, textSize }));
    },
    [updateSettings],
  );

  const setHighContrast = useCallback(
    (highContrast: boolean) => {
      updateSettings((current) => ({ ...current, highContrast }));
    },
    [updateSettings],
  );

  const setSpeechRate = useCallback(
    (speechRate: SpeechRate) => {
      updateSettings((current) => ({ ...current, speechRate }));
    },
    [updateSettings],
  );

  const setVoiceForLocale = useCallback(
    (locale: Locale, voiceId: string | null) => {
      const normalized = normalizeVoiceId(voiceId);
      updateSettings((current) => ({
        ...current,
        voiceByLocale: {
          ...current.voiceByLocale,
          [locale]: normalized,
        },
      }));
    },
    [updateSettings],
  );

  const setShowAllPhrases = useCallback(
    (showAllPhrases: boolean) => {
      updateSettings((current) => ({ ...current, showAllPhrases }));
    },
    [updateSettings],
  );

  const setPhraseHelperConsent = useCallback(
    (phraseHelperConsent: boolean) => {
      updateSettings((current) => ({ ...current, phraseHelperConsent }));
    },
    [updateSettings],
  );

  const resetSettings = useCallback(() => {
    const defaults = createDefaultSettings();
    settingsRef.current = defaults;
    setSettings(defaults);
    applySettingsToDocument(defaults);
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      storageFailed,
      setTextSize,
      setHighContrast,
      setSpeechRate,
      setVoiceForLocale,
      setShowAllPhrases,
      setPhraseHelperConsent,
      resetSettings,
    }),
    [
      settings,
      storageFailed,
      setTextSize,
      setHighContrast,
      setSpeechRate,
      setVoiceForLocale,
      setShowAllPhrases,
      setPhraseHelperConsent,
      resetSettings,
    ],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
}
