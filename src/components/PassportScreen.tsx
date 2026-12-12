"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { BigButton } from "@/components/BigButton";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PassportFieldEditor } from "@/components/PassportFieldEditor";
import {
  PassportShareSection,
  type CopyLinkState,
} from "@/components/PassportShareSection";
import { PassportView } from "@/components/PassportView";
import { QrFullscreenDialog } from "@/components/QrFullscreenDialog";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  createEmptyPassport,
  hasAnyPassportContent,
  PASSPORT_FIELD_LIMITS,
  PASSPORT_FIELDS,
  type PassportData,
  type PassportField,
} from "@/lib/passport";
import { buildPassportUrl } from "@/lib/passportLink";
import { loadPassport, savePassport } from "@/lib/passportStorage";
import { generateQrCode, type QrCodeData } from "@/lib/qr";
import { MAIN_CONTENT_ID } from "@/lib/skipToContent";

interface GeneratedShare {
  url: string;
  qr: QrCodeData;
}

export function PassportScreen() {
  const { dictionary } = useLocale();
  const [passport, setPassport] = useState<PassportData>(createEmptyPassport);
  const [storageFailed, setStorageFailed] = useState(false);
  const [generatedShare, setGeneratedShare] = useState<GeneratedShare | null>(
    null,
  );
  const [qrTooLongError, setQrTooLongError] = useState(false);
  const [copyState, setCopyState] = useState<CopyLinkState>("idle");
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearedStatusVisible, setClearedStatusVisible] = useState(false);

  const previewHeadingId = useId();
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const fullscreenTriggerRef = useRef<HTMLButtonElement | null>(null);
  const clearTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const loaded = loadPassport();
    setPassport(loaded.passport);
    if (!loaded.ok) {
      setStorageFailed(true);
    }
  }, []);

  const persistPassport = useCallback((nextPassport: PassportData) => {
    setPassport(nextPassport);
    const saved = savePassport(nextPassport);
    if (!saved.ok) {
      setStorageFailed(true);
    }
  }, []);

  const invalidateShare = useCallback(() => {
    setGeneratedShare(null);
    setQrTooLongError(false);
    setCopyState("idle");
    setFullscreenOpen(false);
  }, []);

  const handleFieldChange = (field: PassportField, rawValue: string) => {
    const limit = PASSPORT_FIELD_LIMITS[field];
    const nextValue = rawValue.slice(0, limit);
    const nextPassport: PassportData = {
      ...passport,
      [field]: nextValue,
    };

    setClearedStatusVisible(false);
    invalidateShare();
    persistPassport(nextPassport);
  };

  const handleRequestClear = (trigger: HTMLButtonElement) => {
    clearTriggerRef.current = trigger;
    setConfirmClearOpen(true);
  };

  const handleCloseConfirmClear = useCallback(() => {
    setConfirmClearOpen(false);
    const trigger = clearTriggerRef.current;
    clearTriggerRef.current = null;
    if (trigger && trigger.isConnected && !trigger.disabled) {
      trigger.focus();
    } else {
      headingRef.current?.focus();
    }
  }, []);

  const handleConfirmClear = () => {
    invalidateShare();
    persistPassport(createEmptyPassport());
    setClearedStatusVisible(true);
    setConfirmClearOpen(false);
  };

  const handleGenerateQr = () => {
    if (!hasAnyPassportContent(passport) || typeof window === "undefined") {
      return;
    }

    const url = buildPassportUrl(passport, window.location.origin);
    if (!url) {
      setGeneratedShare(null);
      setQrTooLongError(true);
      setCopyState("idle");
      return;
    }

    const qrResult = generateQrCode(url);
    if (!qrResult.ok) {
      setGeneratedShare(null);
      setQrTooLongError(true);
      setCopyState("idle");
      return;
    }

    setGeneratedShare({ url, qr: qrResult.qr });
    setQrTooLongError(false);
    setCopyState("idle");
  };

  const handleOpenFullscreen = (trigger: HTMLButtonElement) => {
    fullscreenTriggerRef.current = trigger;
    setFullscreenOpen(true);
  };

  const handleCloseFullscreen = useCallback(() => {
    setFullscreenOpen(false);
    const trigger = fullscreenTriggerRef.current;
    fullscreenTriggerRef.current = null;
    if (trigger && trigger.isConnected) {
      trigger.focus();
    }
  }, []);

  const handleCopyLink = async () => {
    if (!generatedShare) {
      return;
    }

    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      try {
        await navigator.clipboard.writeText(generatedShare.url);
        setCopyState("copied");
        return;
      } catch {
        // Fall back to a selectable read-only field when clipboard permissions are unavailable.
      }
    }

    setCopyState("manual");
  };

  const hasContent = hasAnyPassportContent(passport);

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
            {dictionary.passport.pageTitle}
          </h1>
          <p className="text-base leading-relaxed text-ink-muted break-words">
            {dictionary.passport.intro}
          </p>
        </div>

        <p className="leafi-tone-peach leafi-tone-card rounded-2xl border-l-[0.375rem] border-l-accent px-4 py-3.5 text-base font-semibold leading-relaxed text-ink break-words">
          {dictionary.passport.privacyNotice}
        </p>

        {storageFailed ? (
          <p
            role="status"
            className="leafi-tone-peach leafi-tone-card rounded-2xl border-l-4 border-l-accent px-4 py-3 text-base font-medium leading-relaxed text-ink break-words"
          >
            {dictionary.passport.storageUnavailable}
          </p>
        ) : null}

        {clearedStatusVisible ? (
          <div className="leafi-tone-sage leafi-tone-card flex flex-wrap items-center justify-between gap-2 rounded-2xl border-l-4 border-l-primary p-3">
            <p
              role="status"
              aria-live="polite"
              className="min-w-0 flex-1 text-base font-semibold text-ink break-words"
            >
              {dictionary.passport.clear.clearedStatus}
            </p>
            <BigButton
              variant="secondary"
              onClick={() => {
                setClearedStatusVisible(false);
                headingRef.current?.focus();
              }}
              className="shrink-0 px-4 py-2"
            >
              {dictionary.passport.dismissStatus}
            </BigButton>
          </div>
        ) : null}

        <section
          aria-label={dictionary.passport.formSectionLabel}
          className="flex flex-col gap-4"
        >
          {PASSPORT_FIELDS.map((field) => (
            <PassportFieldEditor
              key={field}
              field={field}
              value={passport[field]}
              onChange={handleFieldChange}
            />
          ))}

          <BigButton
            variant="secondary"
            disabled={!hasContent}
            onClick={(event) => handleRequestClear(event.currentTarget)}
            className="w-full"
          >
            {dictionary.passport.clear.button}
          </BigButton>
        </section>

        <section
          aria-labelledby={previewHeadingId}
          className="leafi-tray flex flex-col gap-3.5 rounded-3xl p-4 sm:p-5"
        >
          <h2
            id={previewHeadingId}
            className="text-xl font-bold leading-snug text-ink break-words sm:text-2xl"
          >
            {dictionary.passport.preview.heading}
          </h2>

          {hasContent ? (
            <PassportView passport={passport} headingLevel="h3" />
          ) : (
            <p className="leafi-card rounded-2xl p-4 text-base leading-relaxed text-ink-muted break-words">
              {dictionary.passport.preview.empty}
            </p>
          )}
        </section>

        <PassportShareSection
          hasContent={hasContent}
          generatedUrl={generatedShare?.url ?? null}
          generatedQr={generatedShare?.qr ?? null}
          qrTooLongError={qrTooLongError}
          copyState={copyState}
          onGenerate={handleGenerateQr}
          onOpenFullscreen={handleOpenFullscreen}
          onCopyLink={handleCopyLink}
        />
      </main>

      <QrFullscreenDialog
        isOpen={fullscreenOpen}
        qr={generatedShare?.qr ?? null}
        personName={passport.name}
        onClose={handleCloseFullscreen}
      />

      <ConfirmDialog
        isOpen={confirmClearOpen}
        title={dictionary.passport.clear.confirmTitle}
        itemPreview={dictionary.passport.clear.confirmPreview}
        confirmLabel={dictionary.passport.clear.confirmAction}
        cancelLabel={dictionary.passport.clear.cancelAction}
        onConfirm={handleConfirmClear}
        onClose={handleCloseConfirmClear}
      />
    </div>
  );
}
