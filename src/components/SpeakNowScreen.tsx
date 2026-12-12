"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { PhraseArtwork } from "@/components/PhraseArtwork";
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
import { PHRASE_VISUALS, SOFT_TONE_CLASSES } from "@/lib/visuals";

function getPrimaryLayoutClass(index: number): string {
  if (index === 0) {
    return "leafi-phrase-item-wide";
  }
  if (index <= 3) {
    return "leafi-phrase-item-third";
  }
  if (index === 4) {
    return "leafi-phrase-item-pair";
  }
  return "leafi-phrase-item-tail";
}

function getExtraLayoutClass(index: number): string {
  if (index <= 2) {
    return "leafi-phrase-item-third";
  }
  if (index === 3) {
    return "leafi-phrase-item-pair";
  }
  return "leafi-phrase-item-tail";
}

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

  const renderPhraseCard = (
    phraseId: PhraseId,
    layoutClass: string,
    isHero = false,
  ) => {
    const visual = PHRASE_VISUALS[phraseId];
    const isSymbol = visual.artwork.kind === "symbol";

    if (isHero) {
      return (
        <button
          key={phraseId}
          type="button"
          onClick={(event) => handlePhraseClick(phraseId, event.currentTarget)}
          className={[
            layoutClass,
            "inline-flex min-h-16 w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-3xl border-2 border-accent bg-accent px-4 py-2 text-center text-lg font-bold leading-snug text-on-accent whitespace-normal break-words leafi-button-shadow hover:bg-accent-hover active:bg-accent-hover focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus sm:gap-2 sm:px-6 sm:py-3.5 sm:text-xl",
          ].join(" ")}
        >
          <PhraseArtwork
            phraseId={phraseId}
            className="h-9 w-9 sm:h-12 sm:w-12"
          />
          <span>{dictionary.phrases[phraseId]}</span>
        </button>
      );
    }

    return (
      <button
        key={phraseId}
        type="button"
        onClick={(event) => handlePhraseClick(phraseId, event.currentTarget)}
        className={[
          layoutClass,
          SOFT_TONE_CLASSES[visual.tone],
          "leafi-tone-interactive inline-flex min-h-16 w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-3xl px-2.5 py-2 text-center text-[0.9375rem] font-semibold leading-tight text-ink whitespace-normal break-words focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus sm:gap-2 sm:px-4 sm:py-3.5 sm:text-lg sm:leading-snug",
        ].join(" ")}
      >
        <span
          className={
            isSymbol
              ? "leafi-artwork-plate flex items-center justify-center rounded-2xl p-1 sm:p-2"
              : "flex items-center justify-center"
          }
        >
          <PhraseArtwork
            phraseId={phraseId}
            className="h-9 w-9 sm:h-12 sm:w-12"
          />
        </span>
        <span>{dictionary.phrases[phraseId]}</span>
      </button>
    );
  };

  return (
    <div className="leafi-app-shell leafi-app-shell-with-nav mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-2 sm:gap-4">
      <AppHeader />

      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1">
        <h1 className="sr-only">{dictionary.nav.speakNow}</h1>
        <section
          aria-label={dictionary.speakNow.phrasesLabel}
          className="flex flex-col gap-2 sm:gap-4"
        >
          <div className="leafi-phrase-grid gap-2 sm:gap-3">
            {PRIMARY_PHRASE_IDS.map((phraseId, index) =>
              renderPhraseCard(
                phraseId,
                getPrimaryLayoutClass(index),
                phraseId === "help",
              ),
            )}
          </div>

          <button
            type="button"
            aria-expanded={showAllPhrases}
            aria-controls={extraPhrasesId}
            onClick={handleToggleExtraPhrases}
            className="inline-flex min-h-16 w-full min-w-0 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-surface px-4 py-3 text-center text-base font-semibold leading-snug text-ink whitespace-normal break-words hover:bg-surface-hover active:bg-surface-hover focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus sm:text-lg"
          >
            <span>{toggleExtraLabel}</span>
            <svg
              aria-hidden="true"
              focusable="false"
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
                ? "leafi-phrase-grid gap-2 sm:gap-3"
                : "hidden"
            }
          >
            {showAllPhrases
              ? EXTRA_PHRASE_IDS.map((phraseId, index) =>
                  renderPhraseCard(phraseId, getExtraLayoutClass(index)),
                )
              : null}
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-1.5 pt-2">
        <p className="text-sm leading-relaxed text-ink-muted break-words">
          {dictionary.speakNow.disclaimer}
        </p>
        <p className="text-sm leading-relaxed text-ink-muted break-words">
          {dictionary.voice.attribution.prefix}
          <a
            href="https://mulberrysymbols.org"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline underline-offset-2 hover:text-primary-hover"
          >
            {dictionary.voice.attribution.symbolsName}
          </a>
          {dictionary.voice.attribution.authorSeparator}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline underline-offset-2 hover:text-primary-hover"
          >
            {dictionary.voice.attribution.licenseName}
          </a>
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
