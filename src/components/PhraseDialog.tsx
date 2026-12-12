"use client";

import { useEffect, useId, useRef } from "react";
import { BigButton } from "@/components/BigButton";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  PAIN_INTENSITIES,
  type PainIntensity,
  type PhraseId,
} from "@/lib/phrases";

export interface PhraseDialogProps {
  phraseId: PhraseId | null;
  phraseText: string;
  painIntensity: PainIntensity | null;
  speechUnavailable: boolean;
  onSelectPainIntensity: (intensity: PainIntensity) => void;
  onRepeat: () => void;
  onClose: () => void;
}

export function PhraseDialog({
  phraseId,
  phraseText,
  painIntensity,
  speechUnavailable,
  onSelectPainIntensity,
  onRepeat,
  onClose,
}: PhraseDialogProps) {
  const { dictionary } = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const isOpen = phraseId !== null;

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
      aria-labelledby={isOpen ? headingId : undefined}
      onClose={onClose}
      className="inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto border-0 bg-canvas p-0 text-ink backdrop:bg-canvas"
    >
      {isOpen ? (
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-between gap-6 px-5 py-6 sm:px-8 sm:py-8">
          <div className="flex flex-1 flex-col items-center justify-center gap-6">
            <h2
              id={headingId}
              aria-live="polite"
              aria-atomic="true"
              className="w-full text-center text-4xl font-bold leading-tight tracking-tight text-ink break-words sm:text-5xl md:text-6xl"
            >
              {phraseText}
            </h2>

            {speechUnavailable ? (
              <p
                role="status"
                className="w-full max-w-xl rounded-xl border-2 border-border border-l-4 border-l-accent bg-surface px-4 py-3 text-center text-base font-medium leading-relaxed text-ink break-words"
              >
                {dictionary.speakNow.speechUnavailable}
              </p>
            ) : null}

            {phraseId === "pain" ? (
              <div
                role="group"
                aria-label={dictionary.pain.groupLabel}
                className="grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-3"
              >
                {PAIN_INTENSITIES.map((intensity) => {
                  const isSelected = painIntensity === intensity;
                  return (
                    <BigButton
                      key={intensity}
                      variant={isSelected ? "primary" : "secondary"}
                      aria-pressed={isSelected}
                      onClick={() => onSelectPainIntensity(intensity)}
                      className="w-full"
                    >
                      {dictionary.pain.intensities[intensity]}
                    </BigButton>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div
            className={
              speechUnavailable
                ? "grid w-full grid-cols-1 gap-3"
                : "grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3"
            }
          >
            {!speechUnavailable ? (
              <BigButton variant="primary" onClick={onRepeat} className="w-full">
                {dictionary.speakNow.repeat}
              </BigButton>
            ) : null}
            <BigButton
              variant="secondary"
              onClick={handleBackClick}
              className="w-full"
            >
              {dictionary.speakNow.back}
            </BigButton>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
