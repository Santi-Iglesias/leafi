"use client";

import { useEffect, useId, useRef } from "react";
import { BigButton } from "@/components/BigButton";

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  itemPreview: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  itemPreview,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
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

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={isOpen ? headingId : undefined}
      aria-describedby={isOpen ? descriptionId : undefined}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border-2 border-border bg-canvas p-0 text-ink backdrop:bg-ink/60"
    >
      {isOpen ? (
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex flex-col gap-2">
            <h2
              id={headingId}
              className="text-xl font-bold leading-snug text-ink break-words sm:text-2xl"
            >
              {title}
            </h2>
            <p
              id={descriptionId}
              className="rounded-xl border-2 border-border bg-surface px-4 py-3 text-lg font-semibold text-ink break-words"
            >
              {itemPreview}
            </p>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-3">
            <BigButton
              variant="primary"
              onClick={onConfirm}
              className="w-full"
            >
              {confirmLabel}
            </BigButton>
            <BigButton
              variant="secondary"
              onClick={handleCancelClick}
              className="w-full"
            >
              {cancelLabel}
            </BigButton>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
