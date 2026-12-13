"use client";

import { useId } from "react";
import { BigButton } from "@/components/BigButton";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { QrCodeData } from "@/lib/qr";

export type CopyLinkState = "idle" | "copied" | "manual";

export interface PassportShareSectionProps {
  hasContent: boolean;
  generatedUrl: string | null;
  generatedQr: QrCodeData | null;
  qrTooLongError: boolean;
  copyState: CopyLinkState;
  onGenerate: () => void;
  onOpenFullscreen: (trigger: HTMLButtonElement) => void;
  onCopyLink: () => void;
}

export function PassportShareSection({
  hasContent,
  generatedUrl,
  generatedQr,
  qrTooLongError,
  copyState,
  onGenerate,
  onOpenFullscreen,
  onCopyLink,
}: PassportShareSectionProps) {
  const { dictionary } = useLocale();
  const sectionHeadingId = useId();
  const manualLinkInputId = useId();

  return (
    <section
      aria-labelledby={sectionHeadingId}
      className="flex flex-col gap-4 rounded-2xl border-2 border-border bg-surface p-4 sm:p-6"
    >
      <h2
        id={sectionHeadingId}
        className="text-xl font-bold leading-snug text-ink break-words sm:text-2xl"
      >
        {dictionary.passport.share.heading}
      </h2>

      <div className="rounded-xl border-2 border-accent border-l-[0.375rem] bg-canvas p-4">
        <p className="text-base font-semibold leading-relaxed text-ink break-words">
          {dictionary.passport.share.warning}
        </p>
      </div>

      <BigButton
        variant="primary"
        disabled={!hasContent}
        onClick={onGenerate}
        className="w-full"
      >
        {dictionary.passport.share.generateButton}
      </BigButton>

      {!hasContent ? (
        <p className="text-base leading-relaxed text-ink-muted break-words">
          {dictionary.passport.share.emptyHint}
        </p>
      ) : null}

      {qrTooLongError ? (
        <p
          role="alert"
          className="rounded-xl border-2 border-accent border-l-4 bg-canvas px-4 py-3 text-base font-medium leading-relaxed text-ink break-words"
        >
          {dictionary.passport.share.qrTooLongError}
        </p>
      ) : null}

      {generatedQr && generatedUrl ? (
        <div className="flex flex-col items-center gap-4 border-t-2 border-border pt-4">
          <div className="w-full max-w-xs rounded-2xl border-2 border-border bg-white p-2 sm:max-w-sm">
            <QrCodeSvg
              qr={generatedQr}
              label={dictionary.passport.share.qrLabel}
            />
          </div>

          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            <BigButton
              variant="primary"
              onClick={(event) => onOpenFullscreen(event.currentTarget)}
              className="w-full"
            >
              {dictionary.passport.share.viewFullscreen}
            </BigButton>
            <BigButton
              variant="secondary"
              onClick={onCopyLink}
              className="w-full"
            >
              {dictionary.passport.share.copyLink}
            </BigButton>
          </div>

          {copyState === "copied" ? (
            <p
              role="status"
              aria-live="polite"
              className="w-full rounded-xl border-2 border-primary border-l-4 bg-canvas px-4 py-3 text-base font-semibold text-ink break-words"
            >
              {dictionary.passport.share.copiedStatus}
            </p>
          ) : null}

          {copyState === "manual" ? (
            <div className="flex w-full flex-col gap-2 rounded-xl border-2 border-border bg-canvas p-4">
              <p className="text-base font-medium text-ink break-words">
                {dictionary.passport.share.manualCopyNotice}
              </p>
              <label
                htmlFor={manualLinkInputId}
                className="text-sm font-semibold text-ink-muted break-words"
              >
                {dictionary.passport.share.manualCopyLabel}
              </label>
              <input
                id={manualLinkInputId}
                type="text"
                readOnly
                value={generatedUrl}
                onFocus={(event) => event.currentTarget.select()}
                className="min-h-16 w-full rounded-xl border-2 border-border bg-surface px-4 py-3 text-base text-ink focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus"
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
