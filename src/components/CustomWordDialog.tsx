"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { BigButton } from "@/components/BigButton";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  MAX_CUSTOM_WORD_LENGTH,
  normalizeCustomWordText,
} from "@/lib/voiceBoard";

export interface CustomWordDialogProps {
  mode: "add" | "edit" | null;
  initialText: string;
  errorMessage: string | null;
  onSubmit: (rawText: string) => void;
  onClearError: () => void;
  onClose: () => void;
}

export function CustomWordDialog({
  mode,
  initialText,
  errorMessage,
  onSubmit,
  onClearError,
  onClose,
}: CustomWordDialogProps) {
  const { dictionary } = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const headingId = useId();
  const inputId = useId();
  const errorId = useId();
  const [value, setValue] = useState(initialText);
  const isOpen = mode !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      setValue(initialText);
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen, initialText]);

  const handleCancelClick = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    } else {
      onClose();
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(value);
  };

  const title =
    mode === "edit"
      ? dictionary.voice.customWords.dialogEditTitle
      : dictionary.voice.customWords.dialogAddTitle;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={isOpen ? headingId : undefined}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border-2 border-border bg-canvas p-0 text-ink backdrop:bg-ink/60"
    >
      {isOpen ? (
        <form onSubmit={handleFormSubmit} className="flex flex-col gap-5 p-5 sm:p-6">
          <h2
            id={headingId}
            className="text-xl font-bold leading-snug text-ink break-words sm:text-2xl"
          >
            {title}
          </h2>

          <div className="flex flex-col gap-2">
            <label
              htmlFor={inputId}
              className="text-base font-semibold text-ink break-words"
            >
              {dictionary.voice.customWords.inputLabel}
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              value={value}
              maxLength={MAX_CUSTOM_WORD_LENGTH}
              placeholder={dictionary.voice.customWords.inputPlaceholder}
              aria-invalid={errorMessage ? true : undefined}
              aria-describedby={errorMessage ? errorId : undefined}
              onChange={(event) => {
                setValue(event.target.value);
                if (errorMessage) {
                  onClearError();
                }
              }}
              className="min-h-16 w-full rounded-xl border-2 border-border bg-surface px-4 py-3 text-lg text-ink placeholder:text-ink-muted focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-muted">
              <span>
                {normalizeCustomWordText(value).length}{" "}
                {dictionary.voice.customWords.charactersLimitSeparator}{" "}
                {MAX_CUSTOM_WORD_LENGTH}
              </span>
            </div>

            {errorMessage ? (
              <p
                id={errorId}
                role="alert"
                className="rounded-xl border-2 border-border border-l-4 border-l-accent bg-surface px-3 py-2 text-base font-medium text-ink break-words"
              >
                {errorMessage}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-3">
            <BigButton type="submit" variant="primary" className="w-full">
              {dictionary.voice.customWords.save}
            </BigButton>
            <BigButton
              variant="secondary"
              onClick={handleCancelClick}
              className="w-full"
            >
              {dictionary.voice.customWords.cancel}
            </BigButton>
          </div>
        </form>
      ) : null}
    </dialog>
  );
}
