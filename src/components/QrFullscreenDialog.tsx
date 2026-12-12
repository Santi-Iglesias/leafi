"use client";

import { useEffect, useId, useRef } from "react";
import { BigButton } from "@/components/BigButton";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { QrCodeData } from "@/lib/qr";

export interface QrFullscreenDialogProps {
  isOpen: boolean;
  qr: QrCodeData | null;
  personName: string;
  onClose: () => void;
}

export function QrFullscreenDialog({
  isOpen,
  qr,
  personName,
  onClose,
}: QrFullscreenDialogProps) {
  const { dictionary } = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const shouldShow = isOpen && qr !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (shouldShow && !dialog.open) {
      dialog.showModal();
    } else if (!shouldShow && dialog.open) {
      dialog.close();
    }
  }, [shouldShow]);

  const handleBackClick = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    } else {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={shouldShow ? headingId : undefined}
      onClose={onClose}
      className="inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto border-0 bg-canvas p-0 text-ink backdrop:bg-canvas"
    >
      {shouldShow && qr ? (
        <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col justify-between gap-6 px-4 pt-[max(1.25rem,env(safe-area-inset-top,0px))] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:px-8 sm:py-8">
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            <h2
              id={headingId}
              className="text-center text-2xl font-bold leading-snug text-ink break-words sm:text-3xl"
            >
              {personName.trim() || dictionary.passport.share.fullscreenTitle}
            </h2>

            <div className="leafi-card w-full max-w-[min(88vw,28rem)] rounded-3xl bg-white p-2.5">
              <QrCodeSvg qr={qr} label={dictionary.passport.share.qrLabel} />
            </div>

            <p className="text-center text-base leading-relaxed text-ink-muted break-words">
              {dictionary.passport.share.fullscreenHint}
            </p>
          </div>

          <BigButton
            variant="secondary"
            onClick={handleBackClick}
            className="w-full"
          >
            {dictionary.passport.share.fullscreenBack}
          </BigButton>
        </div>
      ) : null}
    </dialog>
  );
}
