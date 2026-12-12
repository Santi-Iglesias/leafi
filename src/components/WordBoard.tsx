"use client";

import { useEffect, useRef } from "react";
import { BigButton } from "@/components/BigButton";
import { SymbolImage } from "@/components/SymbolImage";
import { scrollChildIntoHorizontalView } from "@/lib/horizontalScroll";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  CATEGORY_IDS,
  getSymbolSrc,
  getWordsByCategory,
  type BuiltinWordId,
  type CategoryId,
} from "@/lib/vocabulary";
import type { CustomWord } from "@/lib/voiceBoard";

export interface WordBoardProps {
  selectedCategory: CategoryId;
  customWords: readonly CustomWord[];
  onSelectCategory: (category: CategoryId) => void;
  onAddBuiltinWord: (id: BuiltinWordId) => void;
  onAddCustomWordToMessage: (text: string) => void;
  onOpenAddCustomWord: (trigger: HTMLButtonElement) => void;
  onOpenEditCustomWord: (word: CustomWord, trigger: HTMLButtonElement) => void;
  onOpenDeleteCustomWord: (
    word: CustomWord,
    trigger: HTMLButtonElement,
  ) => void;
}

export function WordBoard({
  selectedCategory,
  customWords,
  onSelectCategory,
  onAddBuiltinWord,
  onAddCustomWordToMessage,
  onOpenAddCustomWord,
  onOpenEditCustomWord,
  onOpenDeleteCustomWord,
}: WordBoardProps) {
  const { locale, dictionary } = useLocale();
  const categoriesRef = useRef<HTMLDivElement | null>(null);
  const categoryButtonRefs = useRef<
    Partial<Record<CategoryId, HTMLButtonElement | null>>
  >({});

  const builtinWords =
    selectedCategory === "own" ? [] : getWordsByCategory(selectedCategory);

  useEffect(() => {
    const container = categoriesRef.current;
    const selectedButton = categoryButtonRefs.current[selectedCategory];
    if (container && selectedButton) {
      scrollChildIntoHorizontalView(container, selectedButton, 0.75);
    }
  }, [selectedCategory, locale]);

  const handleCategoryFocus = (button: HTMLButtonElement) => {
    const container = categoriesRef.current;
    if (container) {
      scrollChildIntoHorizontalView(container, button, 0.75);
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-2 sm:gap-3">
      <div
        ref={categoriesRef}
        role="group"
        aria-label={dictionary.voice.board.categoriesLabel}
        className="relative -mx-3 flex min-w-0 flex-nowrap gap-2 overflow-x-auto px-3 py-2 scroll-px-3 sm:-mx-6 sm:px-6 sm:scroll-px-6"
      >
        {CATEGORY_IDS.map((categoryId) => {
          const isSelected = selectedCategory === categoryId;
          return (
            <button
              key={categoryId}
              ref={(node) => {
                categoryButtonRefs.current[categoryId] = node;
              }}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectCategory(categoryId)}
              onFocus={(event) => handleCategoryFocus(event.currentTarget)}
              className={[
                "inline-flex min-h-16 min-w-[8rem] shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 px-4 py-2 text-center text-base leading-snug whitespace-nowrap sm:text-lg",
                "focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus",
                isSelected
                  ? "border-primary bg-primary font-bold text-on-primary underline decoration-2 underline-offset-4 hover:bg-primary-hover active:bg-primary-hover"
                  : "border-border bg-surface font-semibold text-ink hover:bg-surface-hover active:bg-surface-hover",
              ].join(" ")}
            >
              {dictionary.voice.categories[categoryId]}
            </button>
          );
        })}
      </div>

      <section
        aria-label={`${dictionary.voice.board.wordsRegionLabel}: ${dictionary.voice.categories[selectedCategory]}`}
      >
        {selectedCategory === "own" ? (
          <div className="flex flex-col gap-3">
            <div>
              <BigButton
                variant="primary"
                onClick={(event) => onOpenAddCustomWord(event.currentTarget)}
                className="w-full sm:w-auto"
              >
                {dictionary.voice.customWords.addWord}
              </BigButton>
            </div>

            {customWords.length === 0 ? (
              <p className="rounded-xl border-2 border-border bg-surface p-4 text-base leading-relaxed text-ink-muted break-words">
                {dictionary.voice.customWords.empty}
              </p>
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {customWords.map((word) => (
                  <li
                    key={word.id}
                    className="flex flex-col gap-2 rounded-xl border-2 border-border bg-surface p-2.5"
                  >
                    <BigButton
                      variant="secondary"
                      onClick={() => onAddCustomWordToMessage(word.text)}
                      aria-label={`${dictionary.voice.customWords.addPrefix} ${word.text}`}
                      className="w-full"
                    >
                      {word.text}
                    </BigButton>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2">
                      <BigButton
                        variant="secondary"
                        onClick={(event) =>
                          onOpenEditCustomWord(word, event.currentTarget)
                        }
                        aria-label={`${dictionary.voice.customWords.editPrefix} ${word.text}`}
                        className="w-full px-3 py-2"
                      >
                        {dictionary.voice.customWords.edit}
                      </BigButton>
                      <BigButton
                        variant="secondary"
                        onClick={(event) =>
                          onOpenDeleteCustomWord(word, event.currentTarget)
                        }
                        aria-label={`${dictionary.voice.customWords.deletePrefix} ${word.text}`}
                        className="w-full px-3 py-2"
                      >
                        {dictionary.voice.customWords.delete}
                      </BigButton>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <div className="leafi-large-stack leafi-large-stack-3 grid grid-cols-1 gap-2.5 min-[20rem]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
            {builtinWords.map((word) => {
              const label = dictionary.voice.words[word.id];
              const hasSymbol = word.symbolId !== null;
              return (
                <button
                  key={word.id}
                  type="button"
                  onClick={() => onAddBuiltinWord(word.id)}
                  className={[
                    "inline-flex w-full min-w-0 cursor-pointer items-center justify-center rounded-xl border-2 border-border bg-surface text-center text-base font-semibold leading-snug text-ink whitespace-normal break-words hover:bg-surface-hover active:bg-surface-hover sm:text-lg",
                    "focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus",
                    hasSymbol
                      ? "min-h-28 flex-col gap-2 px-3 py-3"
                      : "min-h-16 px-3 py-2",
                  ].join(" ")}
                >
                  {word.symbolId ? (
                    <SymbolImage
                      key={word.symbolId}
                      src={getSymbolSrc(word.symbolId)}
                      className="h-14 w-14 shrink-0 object-contain"
                    />
                  ) : null}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
