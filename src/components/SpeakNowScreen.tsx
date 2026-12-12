"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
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
  const { settings } = useSettings();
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

  const activePhraseText = activePhraseId
    ? getPhraseText(locale, activePhraseId, painIntensity)
    : "";

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-2 px-3 py-2 sm:gap-4 sm:px-6 sm:py-5">
      <AppHeader />

      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1">
        <h1 className="sr-only">{dictionary.nav.speakNow}</h1>
        <section aria-label={dictionary.speakNow.phrasesLabel}>
          <div className="leafi-large-stack leafi-large-stack-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
            {PHRASE_IDS.map((phraseId) => {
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
