"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BigButton } from "@/components/BigButton";
import { PhraseDialog } from "@/components/PhraseDialog";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  buildPainPhrase,
  getPhraseText,
  PHRASE_IDS,
  type PainIntensity,
  type PhraseId,
} from "@/lib/phrases";
import {
  isSpeechSupported,
  prepareSpeech,
  speak,
  stopSpeaking,
} from "@/lib/speech";

export function SpeakNowScreen() {
  const { locale, dictionary, toggleLocale } = useLocale();
  const [activePhraseId, setActivePhraseId] = useState<PhraseId | null>(null);
  const [painIntensity, setPainIntensity] = useState<PainIntensity | null>(
    null,
  );
  const [speechUnavailable, setSpeechUnavailable] = useState(false);
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);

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
        onError: () => {
          setSpeechUnavailable(true);
        },
      });

      if (!result.ok) {
        setSpeechUnavailable(true);
      }
    },
    [locale],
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

  const activePhraseText = activePhraseId
    ? getPhraseText(locale, activePhraseId, painIntensity)
    : "";

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-3 px-3 py-3 sm:gap-5 sm:px-6 sm:py-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
          {dictionary.app.name}
        </h1>
        <BigButton
          variant="secondary"
          onClick={toggleLocale}
          aria-label={dictionary.header.switchLanguageLabel}
        >
          {dictionary.header.switchLanguage}
        </BigButton>
      </header>

      <main className="flex-1">
        <section aria-label={dictionary.speakNow.phrasesLabel}>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
            {PHRASE_IDS.map((phraseId) => {
              const isHelp = phraseId === "help";
              return (
                <BigButton
                  key={phraseId}
                  variant={isHelp ? "primary" : "secondary"}
                  onClick={(event) =>
                    handlePhraseClick(phraseId, event.currentTarget)
                  }
                  className={isHelp ? "col-span-full w-full" : "w-full"}
                >
                  {dictionary.phrases[phraseId]}
                </BigButton>
              );
            })}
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
