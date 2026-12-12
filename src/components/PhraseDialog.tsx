"use client";

import { useEffect, useId, useRef } from "react";
import { BigButton } from "@/components/BigButton";
import { PhraseArtwork } from "@/components/PhraseArtwork";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  PAIN_INTENSITIES,
  type PainIntensity,
  type PhraseId,
} from "@/lib/phrases";
import { PHRASE_VISUALS, SOFT_TONE_CLASSES } from "@/lib/visuals";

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

  const visual = phraseId ? PHRASE_VISUALS[phraseId] : null;
  const isHelp = phraseId === "help";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={isOpen ? headingId : undefined}
      onClose={onClose}
      className="inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto border-0 bg-canvas p-0 text-ink backdrop:bg-canvas"
    >
      {isOpen && phraseId && visual ? (
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-between gap-6 px-5 pt-[max(1.5rem,env(safe-area-inset-top,0px))] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:px-8 sm:py-8">
          <div className="flex flex-1 flex-col items-center justify-center gap-6">
            <div
              className={
                isHelp
                  ? "flex items-center justify-center rounded-3xl border-2 border-accent bg-accent p-4 text-on-accent leafi-button-shadow"
                  : [
                      SOFT_TONE_CLASSES[visual.tone],
                      "leafi-tone-card flex items-center justify-center rounded-3xl p-4 text-ink",
                    ].join(" ")
              }
            >
              <span
                className={
                  visual.artwork.kind === "symbol"
                    ? "leafi-artwork-plate flex items-center justify-center rounded-2xl p-2"
                    : "flex items-center justify-center"
                }
              >
                <PhraseArtwork
                  phraseId={phraseId}
                  className="h-14 w-14 sm:h-16 sm:w-16"
                />
              </span>
            </div>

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
                className="leafi-tone-peach leafi-tone-card w-full max-w-xl rounded-2xl border-l-4 border-l-accent px-4 py-3 text-center text-base font-medium leading-relaxed text-ink break-words"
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
                      className={
                        isSelected
                          ? "w-full font-bold underline decoration-2 underline-offset-4"
                          : "w-full"
                      }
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
