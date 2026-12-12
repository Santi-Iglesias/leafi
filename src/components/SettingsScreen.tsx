"use client";

import { useCallback, useId, useRef, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { BigButton } from "@/components/BigButton";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PhoneUsageSection } from "@/components/PhoneUsageSection";
import { PhraseHelperSettingsSection } from "@/components/PhraseHelperSettingsSection";
import { SettingsOptionGroup } from "@/components/SettingsOptionGroup";
import { VoiceSettingsSection } from "@/components/VoiceSettingsSection";
import { clearAllLeafiData } from "@/lib/clearAllData";
import type { Locale } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { TEXT_SIZES } from "@/lib/settings";
import { useSettings } from "@/lib/SettingsProvider";
import { MAIN_CONTENT_ID } from "@/lib/skipToContent";
import { stopSpeaking } from "@/lib/speech";

type ContrastOption = "off" | "on";
type ClearStatus = "cleared" | "failed" | null;

export function SettingsScreen() {
  const { locale, dictionary, setLocale, resetLocale } = useLocale();
  const {
    settings,
    storageFailed,
    setTextSize,
    setHighContrast,
    resetSettings,
  } = useSettings();

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearStatus, setClearStatus] = useState<ClearStatus>(null);

  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const clearTriggerRef = useRef<HTMLButtonElement | null>(null);

  const textSizeHeadingId = useId();
  const contrastHeadingId = useId();
  const languageHeadingId = useId();
  const clearDataHeadingId = useId();
  const privacyHeadingId = useId();

  const textSizeOptions = TEXT_SIZES.map((size) => ({
    value: size,
    label: dictionary.settings.textSize.options[size],
  }));

  const contrastOptions: readonly { value: ContrastOption; label: string }[] = [
    { value: "off", label: dictionary.settings.contrast.off },
    { value: "on", label: dictionary.settings.contrast.on },
  ];

  const languageOptions: readonly { value: Locale; label: string }[] = [
    { value: "es", label: dictionary.settings.language.spanish },
    { value: "en", label: dictionary.settings.language.english },
  ];

  const handleRequestClear = (trigger: HTMLButtonElement) => {
    clearTriggerRef.current = trigger;
    setConfirmClearOpen(true);
  };

  const handleCloseConfirmClear = useCallback(() => {
    setConfirmClearOpen(false);
    const trigger = clearTriggerRef.current;
    clearTriggerRef.current = null;
    if (trigger && trigger.isConnected) {
      trigger.focus();
    } else {
      headingRef.current?.focus();
    }
  }, []);

  const handleConfirmClear = () => {
    stopSpeaking();
    const result = clearAllLeafiData();
    resetSettings();
    resetLocale();
    setClearStatus(result.ok ? "cleared" : "failed");
    setConfirmClearOpen(false);
  };

  const clearStatusText =
    clearStatus === "cleared"
      ? dictionary.settings.clearData.clearedStatus
      : clearStatus === "failed"
        ? dictionary.settings.clearData.clearFailedStatus
        : null;

  return (
    <div className="leafi-app-shell leafi-app-shell-with-nav mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-3 sm:gap-5">
      <AppHeader />

      <main
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className="flex min-w-0 flex-1 flex-col gap-5"
      >
        <div className="flex flex-col gap-2">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-bold leading-tight text-ink break-words focus:outline-none sm:text-3xl"
          >
            {dictionary.settings.pageTitle}
          </h1>
          <p className="text-base leading-relaxed text-ink-muted break-words">
            {dictionary.settings.intro}
          </p>
        </div>

        {storageFailed ? (
          <p
            role="status"
            className="leafi-tone-peach leafi-tone-card rounded-2xl border-l-4 border-l-accent px-4 py-3 text-base font-medium leading-relaxed text-ink break-words"
          >
            {dictionary.settings.storageUnavailable}
          </p>
        ) : null}

        {clearStatusText ? (
          <div className="leafi-tone-sage leafi-tone-card flex flex-wrap items-center justify-between gap-2 rounded-2xl border-l-4 border-l-primary p-3">
            <p
              role="status"
              aria-live="polite"
              className="min-w-0 flex-1 text-base font-semibold leading-relaxed text-ink break-words"
            >
              {clearStatusText}
            </p>
            <BigButton
              variant="secondary"
              onClick={() => {
                setClearStatus(null);
                headingRef.current?.focus();
              }}
              className="shrink-0 px-4 py-2"
            >
              {dictionary.settings.dismissStatus}
            </BigButton>
          </div>
        ) : null}

        <section
          aria-labelledby={textSizeHeadingId}
          className="leafi-card flex min-w-0 flex-col gap-3 rounded-3xl p-4 sm:p-5"
        >
          <div className="flex flex-col gap-1">
            <h2
              id={textSizeHeadingId}
              className="text-xl font-bold leading-snug text-ink break-words sm:text-2xl"
            >
              {dictionary.settings.textSize.heading}
            </h2>
            <p className="text-base leading-relaxed text-ink-muted break-words">
              {dictionary.settings.textSize.description}
            </p>
          </div>

          <SettingsOptionGroup
            labelledBy={textSizeHeadingId}
            options={textSizeOptions}
            selectedValue={settings.textSize}
            onSelect={(value) => {
              setClearStatus(null);
              setTextSize(value);
            }}
          />
        </section>

        <section
          aria-labelledby={contrastHeadingId}
          className="leafi-card flex min-w-0 flex-col gap-3 rounded-3xl p-4 sm:p-5"
        >
          <div className="flex flex-col gap-1">
            <h2
              id={contrastHeadingId}
              className="text-xl font-bold leading-snug text-ink break-words sm:text-2xl"
            >
              {dictionary.settings.contrast.heading}
            </h2>
            <p className="text-base leading-relaxed text-ink-muted break-words">
              {dictionary.settings.contrast.description}
            </p>
          </div>

          <SettingsOptionGroup
            labelledBy={contrastHeadingId}
            options={contrastOptions}
            selectedValue={settings.highContrast ? "on" : "off"}
            onSelect={(value) => {
              setClearStatus(null);
              setHighContrast(value === "on");
            }}
          />
        </section>

        <section
          aria-labelledby={languageHeadingId}
          className="leafi-card flex min-w-0 flex-col gap-3 rounded-3xl p-4 sm:p-5"
        >
          <div className="flex flex-col gap-1">
            <h2
              id={languageHeadingId}
              className="text-xl font-bold leading-snug text-ink break-words sm:text-2xl"
            >
              {dictionary.settings.language.heading}
            </h2>
            <p className="text-base leading-relaxed text-ink-muted break-words">
              {dictionary.settings.language.description}
            </p>
          </div>

          <SettingsOptionGroup
            labelledBy={languageHeadingId}
            options={languageOptions}
            selectedValue={locale}
            onSelect={(value) => {
              setClearStatus(null);
              setLocale(value);
            }}
          />
        </section>

        <VoiceSettingsSection />

        <PhoneUsageSection />

        <PhraseHelperSettingsSection />

        <section
          aria-labelledby={clearDataHeadingId}
          className="leafi-card flex min-w-0 flex-col gap-3 rounded-3xl p-4 sm:p-5"
        >
          <h2
            id={clearDataHeadingId}
            className="text-xl font-bold leading-snug text-ink break-words sm:text-2xl"
          >
            {dictionary.settings.clearData.heading}
          </h2>
          <p className="text-base leading-relaxed text-ink break-words">
            {dictionary.settings.clearData.description}
          </p>
          <p className="leafi-tone-peach leafi-tone-card rounded-2xl border-l-[0.375rem] border-l-accent px-4 py-3 text-base font-semibold leading-relaxed text-ink break-words">
            {dictionary.settings.clearData.sharedLinksNotice}
          </p>
          <BigButton
            variant="secondary"
            onClick={(event) => handleRequestClear(event.currentTarget)}
            className="w-full sm:w-auto sm:self-start"
          >
            {dictionary.settings.clearData.button}
          </BigButton>
        </section>

        <section
          aria-labelledby={privacyHeadingId}
          className="leafi-card flex min-w-0 flex-col gap-2 rounded-3xl p-4 sm:p-5"
        >
          <h2
            id={privacyHeadingId}
            className="text-xl font-bold leading-snug text-ink break-words sm:text-2xl"
          >
            {dictionary.settings.privacy.heading}
          </h2>
          <p className="text-base leading-relaxed text-ink break-words">
            {dictionary.settings.privacy.localOnly}{" "}
            {dictionary.settings.privacy.noAccountsOrEmergency}{" "}
            {dictionary.settings.privacy.systemVoices}
          </p>
          <p className="text-base leading-relaxed text-ink break-words">
            {dictionary.settings.privacy.phraseHelper}
          </p>
        </section>
      </main>

      <ConfirmDialog
        isOpen={confirmClearOpen}
        title={dictionary.settings.clearData.confirmTitle}
        itemPreview={dictionary.settings.clearData.confirmPreview}
        confirmLabel={dictionary.settings.clearData.confirmAction}
        cancelLabel={dictionary.settings.clearData.cancelAction}
        onConfirm={handleConfirmClear}
        onClose={handleCloseConfirmClear}
      />
    </div>
  );
}
