"use client";

import { useEffect, useRef, type RefObject } from "react";
import { BackspaceIcon, SpeakerIcon } from "@/components/AppIcons";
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
      className="leafi-stable-chrome leafi-card leafi-bar-shadow sticky top-0 z-20 flex min-w-0 flex-col gap-2 rounded-3xl p-2.5 focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[-0.1875rem] focus-visible:outline-focus sm:p-3.5"
    >
      <div className="leafi-tray min-w-0 rounded-2xl">
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {formattedMessage}
        </p>

        {isEmpty ? (
          <p className="flex min-h-14 items-center px-3.5 py-2 text-base leading-snug text-ink-muted break-words">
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
                  className="leafi-tone-sage leafi-tone-interactive inline-flex min-h-16 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl px-3.5 py-2 text-base font-semibold leading-snug whitespace-nowrap text-ink focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus"
                >
                  <span>{wordText}</span>
                  <span
                    aria-hidden="true"
                    className="font-bold text-ink-muted"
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
          className="inline-flex min-h-16 w-full min-w-0 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-primary bg-primary px-3 py-2 text-center text-lg font-semibold leading-snug text-on-primary whitespace-normal break-words leafi-button-shadow hover:bg-primary-hover active:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus"
        >
          <SpeakerIcon className="h-5 w-5" />
          <span>{dictionary.voice.composer.speak}</span>
        </button>
        <button
          type="button"
          disabled={isEmpty}
          onClick={onDeleteLast}
          className="leafi-card inline-flex min-h-16 w-full min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-2xl px-2.5 py-2 text-center text-base font-semibold leading-snug text-ink whitespace-normal break-words hover:bg-surface-hover active:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus sm:gap-2 sm:text-lg"
        >
          <BackspaceIcon className="h-5 w-5" />
          <span>{dictionary.voice.composer.deleteLast}</span>
        </button>
      </div>
    </section>
  );
}
