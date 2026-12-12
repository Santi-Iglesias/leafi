"use client";

import { useEffect, useId, useRef } from "react";
import { BigButton } from "@/components/BigButton";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export interface VoiceMessageDialogProps {
  messageText: string | null;
  speechUnavailable: boolean;
  onSpeak: () => void;
  onClose: () => void;
}

export function VoiceMessageDialog({
  messageText,
  speechUnavailable,
  onSpeak,
  onClose,
}: VoiceMessageDialogProps) {
  const { dictionary } = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const isOpen = messageText !== null;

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
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-between gap-6 px-5 pt-[max(1.5rem,env(safe-area-inset-top,0px))] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:px-8 sm:py-8">
          <div className="flex flex-1 flex-col items-center justify-center gap-6">
            <h2
              id={headingId}
              className="w-full text-center text-4xl font-bold leading-tight tracking-tight text-ink break-words sm:text-5xl md:text-6xl"
            >
              {messageText}
            </h2>

            {speechUnavailable ? (
              <p
                role="status"
                className="leafi-tone-peach leafi-tone-card w-full max-w-xl rounded-2xl border-l-4 border-l-accent px-4 py-3 text-center text-base font-medium leading-relaxed text-ink break-words"
              >
                {dictionary.speakNow.speechUnavailable}
              </p>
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
              <BigButton variant="primary" onClick={onSpeak} className="w-full">
                {dictionary.voice.dialog.speak}
              </BigButton>
            ) : null}
            <BigButton
              variant="secondary"
              onClick={handleBackClick}
              className="w-full"
            >
              {dictionary.voice.dialog.back}
            </BigButton>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
