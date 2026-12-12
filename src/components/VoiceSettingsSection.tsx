"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { BigButton } from "@/components/BigButton";
import { SettingsOptionGroup } from "@/components/SettingsOptionGroup";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { SPEECH_RATES } from "@/lib/settings";
import { useSettings } from "@/lib/SettingsProvider";
import {
  formatVoiceLabel,
  getVoiceId,
  getVoicesForLocale,
  isSpeechSupported,
  speak,
  stopSpeaking,
  subscribeVoices,
} from "@/lib/speech";

export function VoiceSettingsSection() {
  const { locale, dictionary } = useLocale();
  const { settings, setSpeechRate, setVoiceForLocale } = useSettings();
  const [speechSupported, setSpeechSupported] = useState<boolean | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [testFailed, setTestFailed] = useState(false);

  const headingId = useId();
  const selectId = useId();
  const rateHeadingId = useId();

  useEffect(() => {
    const supported = isSpeechSupported();
    setSpeechSupported(supported);
    if (!supported) {
      return;
    }

    const unsubscribe = subscribeVoices((loadedVoices) => {
      setVoices(loadedVoices);
    });

    return () => {
      unsubscribe();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    setTestFailed(false);
  }, [locale, settings.speechRate, settings.voiceByLocale]);

  const localeVoices = useMemo(
    () => getVoicesForLocale(voices, locale),
    [voices, locale],
  );

  const savedVoiceId = settings.voiceByLocale[locale];
  const hasSavedVoice =
    savedVoiceId !== null &&
    localeVoices.some((voice) => getVoiceId(voice) === savedVoiceId);
  const isSavedVoiceMissing =
    speechSupported === true &&
    savedVoiceId !== null &&
    localeVoices.length > 0 &&
    !hasSavedVoice;

  const rateOptions = SPEECH_RATES.map((rate) => ({
    value: rate,
    label: dictionary.settings.voice.rates[rate],
  }));

  const handleTestVoice = () => {
    if (!isSpeechSupported()) {
      setSpeechSupported(false);
      return;
    }

    setTestFailed(false);
    // Speak synchronously inside the click gesture so iOS Safari allows audio output.
    const result = speak(dictionary.settings.voice.testPhrase, locale, {
      voiceId: savedVoiceId,
      rate: settings.speechRate,
      onError: () => {
        setTestFailed(true);
      },
    });

    if (!result.ok) {
      setTestFailed(true);
    }
  };

  return (
    <section
      aria-labelledby={headingId}
      className="leafi-card flex min-w-0 flex-col gap-4 rounded-3xl p-4 sm:p-5"
    >
      <div className="flex flex-col gap-1">
        <h2
          id={headingId}
          className="text-xl font-bold leading-snug text-ink break-words sm:text-2xl"
        >
          {dictionary.settings.voice.heading}
        </h2>
        <p className="text-base leading-relaxed text-ink-muted break-words">
          {dictionary.settings.voice.description}
        </p>
      </div>

      {speechSupported === false ? (
        <p
          role="status"
          className="leafi-tone-peach leafi-tone-card rounded-2xl border-l-4 border-l-accent px-4 py-3 text-base font-medium leading-relaxed text-ink break-words"
        >
          {dictionary.settings.voice.unsupported}
        </p>
      ) : (
        <>
          <div className="flex min-w-0 flex-col gap-2">
            <label
              htmlFor={selectId}
              className="text-base font-bold leading-snug text-ink break-words sm:text-lg"
            >
              {dictionary.settings.voice.selectLabel}
            </label>
            <select
              id={selectId}
              value={hasSavedVoice && savedVoiceId ? savedVoiceId : ""}
              onChange={(event) => {
                const value = event.target.value;
                setVoiceForLocale(locale, value ? value : null);
              }}
              className="min-h-16 w-full max-w-full rounded-2xl border-2 border-border bg-canvas px-3 py-3 text-base font-medium text-ink focus:bg-surface focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus sm:px-4 sm:text-lg"
            >
              <option value="">
                {dictionary.settings.voice.automaticOption}
              </option>
              {localeVoices.map((voice) => {
                const id = getVoiceId(voice);
                return (
                  <option key={id} value={id}>
                    {formatVoiceLabel(voice)}
                  </option>
                );
              })}
            </select>

            {speechSupported === true && localeVoices.length === 0 ? (
              <p
                role="status"
                className="leafi-tone-peach leafi-tone-card rounded-2xl border-l-4 border-l-accent px-4 py-3 text-base leading-relaxed text-ink break-words"
              >
                {dictionary.settings.voice.noVoicesForLanguage}
              </p>
            ) : null}

            {isSavedVoiceMissing ? (
              <p
                role="status"
                className="leafi-tone-peach leafi-tone-card rounded-2xl border-l-4 border-l-accent px-4 py-3 text-base leading-relaxed text-ink break-words"
              >
                {dictionary.settings.voice.savedVoiceMissing}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <h3
              id={rateHeadingId}
              className="text-base font-bold leading-snug text-ink break-words sm:text-lg"
            >
              {dictionary.settings.voice.rateHeading}
            </h3>
            <SettingsOptionGroup
              labelledBy={rateHeadingId}
              options={rateOptions}
              selectedValue={settings.speechRate}
              onSelect={setSpeechRate}
            />
          </div>

          <div className="flex flex-col gap-3">
            <BigButton
              variant="primary"
              onClick={handleTestVoice}
              className="w-full sm:w-auto sm:self-start"
            >
              {dictionary.settings.voice.testButton}
            </BigButton>

            {testFailed ? (
              <p
                role="alert"
                className="leafi-tone-peach leafi-tone-card rounded-2xl border-l-4 border-l-accent px-4 py-3 text-base font-medium leading-relaxed text-ink break-words"
              >
                {dictionary.settings.voice.testFailed}
              </p>
            ) : null}
          </div>
        </>
      )}
    </section>
  );
}
