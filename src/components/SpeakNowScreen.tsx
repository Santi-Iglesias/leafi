"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { BigButton } from "@/components/BigButton";
import { PhraseDialog } from "@/components/PhraseDialog";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  buildPainPhrase,
  EXTRA_PHRASE_IDS,
  getPhraseText,
  PRIMARY_PHRASE_IDS,
  type PainIntensity,
  type PhraseId,
} from "@/lib/phrases";
import { useSettings } from "@/lib/SettingsProvider";
import { MAIN_CONTENT_ID } from "@/lib/skipToContent";
import {
  isSpeechSupported,
  prepareSpeech,
  speak,
  stopSpeaking,
} from "@/lib/speech";

export function SpeakNowScreen() {
  const { locale, dictionary } = useLocale();
  const { settings, setShowAllPhrases } = useSettings();
  const [activePhraseId, setActivePhraseId] = useState<PhraseId | null>(null);
  const [painIntensity, setPainIntensity] = useState<PainIntensity | null>(
    null,
  );
  const [speechUnavailable, setSpeechUnavailable] = useState(false);
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);
  const extraPhrasesId = useId();
  const showAllPhrases = settings.showAllPhrases;

  useEffect(() => {
    const cleanup = prepareSpeech();
    return () => {
      cleanup();
      stopSpeaking();
    };
  }, []);

  const speakNow = useCallback(
    (text: string) => {
      if (!isSpeechSupported()) {
        setSpeechUnavailable(true);
        return;
      }

      setSpeechUnavailable(false);
      // Speak synchronously inside the click gesture so iOS Safari allows audio output.
      const result = speak(text, locale, {
        voiceId: settings.voiceByLocale[locale],
        rate: settings.speechRate,
        onError: () => {
          setSpeechUnavailable(true);
        },
      });

      if (!result.ok) {
        setSpeechUnavailable(true);
      }
    },
    [locale, settings.speechRate, settings.voiceByLocale],
  );

  const handlePhraseClick = (
    phraseId: PhraseId,
    button: HTMLButtonElement,
  ) => {
    triggerButtonRef.current = button;
    const text = getPhraseText(locale, phraseId, null);
    setActivePhraseId(phraseId);
    setPainIntensity(null);
    speakNow(text);
  };

  const handleSelectPainIntensity = (intensity: PainIntensity) => {
    const text = buildPainPhrase(locale, intensity);
    setPainIntensity(intensity);
    speakNow(text);
  };

  const handleRepeat = () => {
    if (!activePhraseId) {
      return;
    }
    const text = getPhraseText(locale, activePhraseId, painIntensity);
    speakNow(text);
  };

  const handleDialogClose = useCallback(() => {
    stopSpeaking();
    setActivePhraseId(null);
    setPainIntensity(null);
    setSpeechUnavailable(false);

    const trigger = triggerButtonRef.current;
    triggerButtonRef.current = null;
    if (trigger && trigger.isConnected) {
      trigger.focus();
    }
  }, []);

  const handleToggleExtraPhrases = () => {
    setShowAllPhrases(!showAllPhrases);
  };

  const activePhraseText = activePhraseId
    ? getPhraseText(locale, activePhraseId, painIntensity)
    : "";

  const toggleExtraLabel = showAllPhrases
    ? dictionary.speakNow.fewerPhrases
    : `${dictionary.speakNow.morePhrases} (${EXTRA_PHRASE_IDS.length})`;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-2 px-3 py-2 sm:gap-4 sm:px-6 sm:py-5">
      <AppHeader />

      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1">
        <h1 className="sr-only">{dictionary.nav.speakNow}</h1>
        <section
          aria-label={dictionary.speakNow.phrasesLabel}
          className="flex flex-col gap-3 sm:gap-4"
        >
          <div className="leafi-large-stack leafi-large-stack-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
            {PRIMARY_PHRASE_IDS.map((phraseId) => {
              const isHelp = phraseId === "help";
              return (
                <BigButton
                  key={phraseId}
                  variant={isHelp ? "primary" : "secondary"}
                  onClick={(event) =>
                    handlePhraseClick(phraseId, event.currentTarget)
                  }
                  className={
                    isHelp
                      ? "col-span-full w-full px-3 py-2 sm:px-5 sm:py-3.5"
                      : "w-full px-2.5 py-2 sm:px-5 sm:py-3.5"
                  }
                >
                  {dictionary.phrases[phraseId]}
                </BigButton>
              );
            })}
          </div>

          <button
            type="button"
            aria-expanded={showAllPhrases}
            aria-controls={extraPhrasesId}
            onClick={handleToggleExtraPhrases}
            className="inline-flex min-h-16 w-full min-w-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-canvas px-4 py-3 text-center text-base font-semibold leading-snug text-ink whitespace-normal break-words hover:bg-surface-hover active:bg-surface-hover focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus sm:text-lg"
          >
            <span>{toggleExtraLabel}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 shrink-0"
            >
              {showAllPhrases ? (
                <path d="M18 15l-6-6-6 6" />
              ) : (
                <path d="M6 9l6 6 6-6" />
              )}
            </svg>
          </button>

          <div
            id={extraPhrasesId}
            hidden={!showAllPhrases}
            className={
              showAllPhrases
                ? "leafi-large-stack leafi-large-stack-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3"
                : "hidden"
            }
          >
            {showAllPhrases
              ? EXTRA_PHRASE_IDS.map((phraseId) => (
                  <BigButton
                    key={phraseId}
                    variant="secondary"
                    onClick={(event) =>
                      handlePhraseClick(phraseId, event.currentTarget)
                    }
                    className="w-full px-2.5 py-2 sm:px-5 sm:py-3.5"
                  >
                    {dictionary.phrases[phraseId]}
                  </BigButton>
                ))
              : null}
          </div>
        </section>
      </main>

      <footer className="pt-1">
        <p className="text-sm leading-relaxed text-ink-muted break-words">
          {dictionary.speakNow.disclaimer}
        </p>
      </footer>

      <PhraseDialog
        phraseId={activePhraseId}
        phraseText={activePhraseText}
        painIntensity={painIntensity}
        speechUnavailable={speechUnavailable}
        onSelectPainIntensity={handleSelectPainIntensity}
        onRepeat={handleRepeat}
        onClose={handleDialogClose}
      />
    </div>
  );
}
