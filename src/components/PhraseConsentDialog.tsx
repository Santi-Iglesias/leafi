"use client";

import { useEffect, useId, useRef } from "react";
import { BigButton } from "@/components/BigButton";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export interface PhraseConsentDialogProps {
  isOpen: boolean;
  onAccept: () => void;
  onClose: () => void;
}

export function PhraseConsentDialog({
  isOpen,
  onAccept,
  onClose,
}: PhraseConsentDialogProps) {
  const { dictionary } = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const descriptionId = useId();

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

  const handleCancelClick = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    } else {
      onClose();
    }
  };

  const copy = dictionary.voice.phraseHelper;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={isOpen ? headingId : undefined}
      aria-describedby={isOpen ? descriptionId : undefined}
      onClose={onClose}
      className="leafi-card m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl p-0 text-ink backdrop:bg-ink/60"
    >
      {isOpen ? (
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex flex-col gap-3">
            <h2
              id={headingId}
              className="text-xl font-bold leading-snug text-ink break-words sm:text-2xl"
            >
              {copy.consentTitle}
            </h2>

            <div id={descriptionId} className="flex flex-col gap-2.5">
              <p className="text-base leading-relaxed text-ink break-words">
                {copy.consentBody}
              </p>
              <p className="leafi-tone-peach leafi-tone-card rounded-2xl border-l-4 border-l-accent px-4 py-3 text-base font-semibold leading-relaxed text-ink break-words">
                {copy.consentAccuracyNote}
              </p>
              <p className="text-base leading-relaxed text-ink-muted break-words">
                {copy.consentRevokeNote}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-3">
            <BigButton variant="primary" onClick={onAccept} className="w-full">
              {copy.consentAccept}
            </BigButton>
            <BigButton
              variant="secondary"
              onClick={handleCancelClick}
              className="w-full"
            >
              {copy.consentCancel}
            </BigButton>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
