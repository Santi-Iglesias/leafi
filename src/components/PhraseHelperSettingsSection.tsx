"use client";

import { useEffect, useId, useRef, useState } from "react";
import { BigButton } from "@/components/BigButton";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  checkPhraseAvailability,
  getCachedPhraseAvailability,
} from "@/lib/phraseClient";
import { useSettings } from "@/lib/SettingsProvider";

export function PhraseHelperSettingsSection() {
  const { dictionary } = useLocale();
  const { settings, setPhraseHelperConsent } = useSettings();
  const [available, setAvailable] = useState(false);
  const [revokedNotice, setRevokedNotice] = useState(false);
  const headingId = useId();
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const cached = getCachedPhraseAvailability();
    if (cached?.available) {
      setAvailable(true);
      return;
    }

    const controller = new AbortController();
    void checkPhraseAvailability({ signal: controller.signal }).then(
      (result) => {
        if (!controller.signal.aborted && result.available) {
          setAvailable(true);
        }
      },
    );

    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (settings.phraseHelperConsent) {
      setRevokedNotice(false);
    }
  }, [settings.phraseHelperConsent]);

  if (!available && !settings.phraseHelperConsent && !revokedNotice) {
    return null;
  }

  const copy = dictionary.settings.phraseHelper;

  const handleRevoke = () => {
    setPhraseHelperConsent(false);
    setRevokedNotice(true);
    headingRef.current?.focus();
  };

  return (
    <section
      aria-labelledby={headingId}
      className="leafi-card flex min-w-0 flex-col gap-3 rounded-3xl p-4 sm:p-5"
    >
      <div className="flex flex-col gap-1">
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-bold leading-snug text-ink break-words focus:outline-none sm:text-2xl"
        >
          {copy.heading}
        </h2>
        <p className="text-base leading-relaxed text-ink-muted break-words">
          {copy.description}
        </p>
      </div>

      {settings.phraseHelperConsent ? (
        <>
          <p
            role="status"
            className="leafi-tone-sage leafi-tone-card rounded-2xl border-l-4 border-l-primary px-4 py-3 text-base font-semibold leading-relaxed text-ink break-words"
          >
            {copy.statusAllowed}
          </p>
          <BigButton
            variant="secondary"
            onClick={handleRevoke}
            className="w-full sm:w-auto sm:self-start"
          >
            {copy.revokeButton}
          </BigButton>
        </>
      ) : (
        <p
          role="status"
          aria-live="polite"
          className={
            revokedNotice
              ? "leafi-tone-sage leafi-tone-card rounded-2xl border-l-4 border-l-primary px-4 py-3 text-base font-semibold leading-relaxed text-ink break-words"
              : "leafi-tray rounded-2xl px-4 py-3 text-base font-medium leading-relaxed text-ink break-words"
          }
        >
          {revokedNotice ? copy.revokedStatus : copy.statusNotAllowed}
        </p>
      )}
    </section>
  );
}
