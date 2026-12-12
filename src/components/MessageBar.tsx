"use client";

import { useEffect, useRef, type RefObject } from "react";
import { scrollChildIntoHorizontalView } from "@/lib/horizontalScroll";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { getTokenText, type MessageToken } from "@/lib/voiceBoard";

export interface MessageBarProps {
  tokens: readonly MessageToken[];
  formattedMessage: string;
  composerRef: RefObject<HTMLElement | null>;
  onRemoveToken: (index: number) => void;
  onSpeak: (trigger: HTMLButtonElement) => void;
  onDeleteLast: () => void;
}

export function MessageBar({
  tokens,
  formattedMessage,
  composerRef,
  onRemoveToken,
  onSpeak,
  onDeleteLast,
}: MessageBarProps) {
  const { locale, dictionary } = useLocale();
  const isEmpty = tokens.length === 0;
  const stripRef = useRef<HTMLDivElement | null>(null);
  const prevTokenCountRef = useRef(tokens.length);

  useEffect(() => {
    const strip = stripRef.current;
    if (strip && tokens.length > prevTokenCountRef.current) {
      // Keep the most recently added word visible without smooth-scroll animation.
      strip.scrollLeft = strip.scrollWidth;
    }
    prevTokenCountRef.current = tokens.length;
  }, [tokens]);

  const handleTokenFocus = (button: HTMLButtonElement) => {
    const strip = stripRef.current;
    if (strip) {
      scrollChildIntoHorizontalView(strip, button, 0.5);
    }
  };

  return (
    <section
      ref={composerRef}
      tabIndex={-1}
      aria-label={dictionary.voice.composer.sectionLabel}
      className="leafi-stable-chrome sticky top-0 z-20 -mx-[0.75rem] flex min-w-0 flex-col gap-2 border-b-2 border-border bg-canvas px-3 py-1.5 focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[-0.1875rem] focus-visible:outline-focus sm:-mx-[1.5rem] sm:px-6 sm:py-2.5"
    >
      <div className="min-w-0 rounded-xl border-2 border-border bg-surface">
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {formattedMessage}
        </p>

        {isEmpty ? (
          <p className="flex min-h-14 items-center px-3 py-2 text-base leading-snug text-ink-muted break-words">
            {dictionary.voice.composer.empty}
          </p>
        ) : (
          <div
            ref={stripRef}
            className="relative flex flex-nowrap items-center gap-2 overflow-x-auto p-2 scroll-px-2"
          >
            {tokens.map((token, index) => {
              const wordText = getTokenText(token, locale);
              const tokenKey =
                token.type === "builtin"
                  ? `${index}-b-${token.id}`
                  : `${index}-c-${token.text}`;

              return (
                <button
                  key={tokenKey}
                  type="button"
                  onClick={() => onRemoveToken(index)}
                  onFocus={(event) => handleTokenFocus(event.currentTarget)}
                  aria-label={`${dictionary.voice.composer.removeWordPrefix} ${wordText}`}
                  className="inline-flex min-h-16 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-border bg-surface px-3 py-2 text-base font-semibold leading-snug whitespace-nowrap text-ink hover:bg-surface-hover active:bg-surface-hover focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus"
                >
                  <span>{wordText}</span>
                  <span
                    aria-hidden="true"
                    className="ml-2 font-bold text-ink-muted"
                  >
                    ×
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="leafi-message-actions grid grid-cols-1 gap-2 min-[20rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <button
          type="button"
          disabled={isEmpty}
          onClick={(event) => onSpeak(event.currentTarget)}
          className="inline-flex min-h-16 w-full min-w-0 cursor-pointer items-center justify-center rounded-xl border-2 border-primary bg-primary px-3 py-2 text-center text-lg font-semibold leading-snug text-on-primary whitespace-normal break-words hover:bg-primary-hover active:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus"
        >
          {dictionary.voice.composer.speak}
        </button>
        <button
          type="button"
          disabled={isEmpty}
          onClick={onDeleteLast}
          className="inline-flex min-h-16 w-full min-w-0 cursor-pointer items-center justify-center rounded-xl border-2 border-border bg-surface px-2.5 py-2 text-center text-base font-semibold leading-snug text-ink whitespace-normal break-words hover:bg-surface-hover active:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus sm:text-lg"
        >
          {dictionary.voice.composer.deleteLast}
        </button>
      </div>
    </section>
  );
}
