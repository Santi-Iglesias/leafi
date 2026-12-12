"use client";

import { useEffect, useId, useRef, useState } from "react";
import { BigButton } from "@/components/BigButton";
import { SettingsOptionGroup } from "@/components/SettingsOptionGroup";
import type { Locale } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  formatPhraseMetrics,
  requestPhraseOptions,
  type PhraseClientErrorCode,
} from "@/lib/phraseClient";
import type { PhraseMetrics } from "@/lib/phraseServer";

export interface PhraseHelperDialogProps {
  isOpen: boolean;
  words: readonly string[];
  formattedMessage: string;
  initialLanguage: Locale;
  onSelectOption: (optionText: string, language: Locale) => void;
  onClose: () => void;
}

type HelperState =
  | { status: "idle" }
  | { status: "loading" }
  | {
      status: "ready";
      options: string[];
      language: Locale;
      metrics: PhraseMetrics;
    }
  | {
      status: "error";
      error: PhraseClientErrorCode;
      retryAfterSeconds?: number;
    };

export function PhraseHelperDialog({
  isOpen,
  words,
  formattedMessage,
  initialLanguage,
  onSelectOption,
  onClose,
}: PhraseHelperDialogProps) {
  const { dictionary } = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const languageLabelId = useId();
  const [selectedLanguage, setSelectedLanguage] = useState<Locale | null>(null);
  const [requestNonce, setRequestNonce] = useState(0);
  const [state, setState] = useState<HelperState>({ status: "idle" });
  const outputLanguage = selectedLanguage ?? initialLanguage;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setSelectedLanguage(null);
      setState({ status: "idle" });
      return;
    }

    const controller = new AbortController();
    setState({ status: "loading" });

    void requestPhraseOptions(words, outputLanguage, {
      signal: controller.signal,
    }).then((result) => {
      if (controller.signal.aborted) {
        return;
      }

      if (result.ok) {
        setState({
          status: "ready",
          options: result.options,
          language: result.language,
          metrics: result.metrics,
        });
      } else if (result.error !== "aborted") {
        setState({
          status: "error",
          error: result.error,
          retryAfterSeconds: result.retryAfterSeconds,
        });
      }
    });

    return () => {
      controller.abort();
    };
  }, [isOpen, words, outputLanguage, requestNonce]);

  const handleBackClick = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    } else {
      onClose();
    }
  };

  const copy = dictionary.voice.phraseHelper;
  const languageOptions: readonly { value: Locale; label: string }[] = [
    { value: "es", label: copy.languageSpanish },
    { value: "en", label: copy.languageEnglish },
  ];

  const errorMessage = (() => {
    if (state.status !== "error") {
      return null;
    }
    switch (state.error) {
      case "offline":
      case "network_error":
        return copy.errorOffline;
      case "rate_limited":
        if (state.retryAfterSeconds) {
          return `${copy.errorRateLimitedWithSecondsPrefix}${state.retryAfterSeconds}${copy.errorRateLimitedWithSecondsSuffix}`;
        }
        return copy.errorRateLimited;
      case "too_many_words":
        return copy.errorTooManyWords;
      case "malformed_response":
        return copy.errorMalformed;
      case "timeout":
        return copy.errorTimeout;
      default:
        return copy.errorGeneric;
    }
  })();

  const metricsSummary =
    state.status === "ready"
      ? formatPhraseMetrics(state.metrics, {
          ms: copy.metricsMsUnit,
          tokensPerSecond: copy.metricsTokensPerSecondUnit,
        })
      : null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={isOpen ? headingId : undefined}
      onClose={onClose}
      className="leafi-card m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-2xl overflow-y-auto rounded-3xl p-0 text-ink backdrop:bg-ink/60"
    >
      {isOpen ? (
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex flex-col gap-2">
            <h2
              id={headingId}
              className="text-xl font-bold leading-snug text-ink break-words sm:text-2xl"
            >
              {copy.dialogTitle}
            </h2>

            <div className="leafi-tray flex flex-col gap-1 rounded-2xl px-4 py-3">
              <p className="text-sm font-semibold text-ink-muted break-words">
                {copy.wordsLabel}
              </p>
              <p className="text-lg font-semibold leading-snug text-ink break-words">
                {formattedMessage}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h3
              id={languageLabelId}
              className="text-base font-bold leading-snug text-ink break-words"
            >
              {copy.outputLanguageLabel}
            </h3>
            <SettingsOptionGroup
              labelledBy={languageLabelId}
              options={languageOptions}
              selectedValue={outputLanguage}
              onSelect={setSelectedLanguage}
            />
          </div>

          {state.status === "loading" ? (
            <p
              role="status"
              aria-live="polite"
              className="leafi-tray rounded-2xl px-4 py-4 text-base font-semibold leading-relaxed text-ink break-words"
            >
              {copy.loading}
            </p>
          ) : null}

          {state.status === "error" && errorMessage ? (
            <div className="flex flex-col gap-3">
              <p
                role="alert"
                className="leafi-tone-peach leafi-tone-card rounded-2xl border-l-4 border-l-accent px-4 py-3.5 text-base font-semibold leading-relaxed text-ink break-words"
              >
                {errorMessage}
              </p>
              {state.error !== "too_many_words" ? (
                <BigButton
                  variant="primary"
                  onClick={() => setRequestNonce((current) => current + 1)}
                  className="w-full"
                >
                  {copy.retry}
                </BigButton>
              ) : null}
            </div>
          ) : null}

          {state.status === "ready" ? (
            <div className="flex flex-col gap-3">
              <p className="text-base leading-relaxed text-ink-muted break-words">
                {copy.chooseHint}
              </p>

              <ul className="flex flex-col gap-2.5">
                {state.options.map((option) => (
                  <li key={option}>
                    <button
                      type="button"
                      onClick={() => onSelectOption(option, state.language)}
                      className="leafi-tone-sage leafi-tone-interactive flex min-h-16 w-full cursor-pointer items-center justify-start rounded-2xl px-4 py-3.5 text-left text-lg font-bold leading-snug text-ink whitespace-normal break-words focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus sm:px-5 sm:text-xl"
                    >
                      {option}
                    </button>
                  </li>
                ))}
              </ul>

              {metricsSummary ? (
                <p className="text-sm leading-relaxed text-ink-muted break-words">
                  <span className="sr-only">{copy.metricsLabel}: </span>
                  {metricsSummary}
                </p>
              ) : null}
            </div>
          ) : null}

          <BigButton
            variant="secondary"
            onClick={handleBackClick}
            className="w-full"
          >
            {copy.back}
          </BigButton>
        </div>
      ) : null}
    </dialog>
  );
}
