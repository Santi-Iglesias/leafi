"use client";

import { useEffect, useRef } from "react";
import { BasicsWordIcon, CategoryIcon } from "@/components/AppIcons";
import { BigButton } from "@/components/BigButton";
import { SymbolImage } from "@/components/SymbolImage";
import { scrollChildIntoHorizontalView } from "@/lib/horizontalScroll";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  CATEGORY_VISUALS,
  isBasicsWordId,
  SOFT_TONE_CLASSES,
} from "@/lib/visuals";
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
  const selectedToneClass =
    SOFT_TONE_CLASSES[CATEGORY_VISUALS[selectedCategory].tone];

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
    <div className="flex min-w-0 flex-col gap-2.5 sm:gap-3.5">
      <div
        ref={categoriesRef}
        role="group"
        aria-label={dictionary.voice.board.categoriesLabel}
        className="relative -mx-3 flex min-w-0 flex-nowrap gap-2 overflow-x-auto px-3 py-2 scroll-px-3 sm:-mx-6 sm:px-6 sm:scroll-px-6"
      >
        {CATEGORY_IDS.map((categoryId) => {
          const isSelected = selectedCategory === categoryId;
          const visual = CATEGORY_VISUALS[categoryId];
          const toneClass = SOFT_TONE_CLASSES[visual.tone];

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
                toneClass,
                "inline-flex min-h-16 min-w-[8rem] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl px-3.5 py-2 text-center text-base leading-snug whitespace-nowrap sm:px-4 sm:text-lg",
                "focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus",
                isSelected
                  ? "border-2 border-primary bg-primary font-bold text-on-primary leafi-button-shadow hover:bg-primary-hover active:bg-primary-hover"
                  : "leafi-tone-interactive font-semibold text-ink",
              ].join(" ")}
            >
              {visual.artwork.kind === "symbol" ? (
                <span className="leafi-artwork-plate flex h-9 w-9 shrink-0 items-center justify-center rounded-xl p-1">
                  <SymbolImage
                    key={visual.artwork.symbolId}
                    src={getSymbolSrc(visual.artwork.symbolId)}
                    className="h-7 w-7 object-contain"
                  />
                </span>
              ) : (
                <span
                  className={
                    isSelected
                      ? "flex h-7 w-7 shrink-0 items-center justify-center"
                      : "leafi-artwork-plate flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-ink"
                  }
                >
                  <CategoryIcon id={visual.artwork.iconId} className="h-5 w-5" />
                </span>
              )}
              <span
                className={
                  isSelected
                    ? "underline decoration-2 underline-offset-4"
                    : undefined
                }
              >
                {dictionary.voice.categories[categoryId]}
              </span>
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
              <p className="leafi-card rounded-3xl p-5 text-base leading-relaxed text-ink-muted break-words">
                {dictionary.voice.customWords.empty}
              </p>
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {customWords.map((word) => (
                  <li
                    key={word.id}
                    className="leafi-card flex flex-col gap-2.5 rounded-3xl p-3"
                  >
                    <BigButton
                      variant="secondary"
                      onClick={() => onAddCustomWordToMessage(word.text)}
                      aria-label={`${dictionary.voice.customWords.addPrefix} ${word.text}`}
                      className="leafi-tone-sand leafi-tone-interactive w-full"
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
          <div
            className={[
              selectedToneClass,
              "leafi-large-stack leafi-large-stack-3 grid grid-cols-1 gap-2.5 min-[20rem]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4",
            ].join(" ")}
          >
            {builtinWords.map((word) => {
              const label = dictionary.voice.words[word.id];
              const hasSymbol = word.symbolId !== null;
              return (
                <button
                  key={word.id}
                  type="button"
                  onClick={() => onAddBuiltinWord(word.id)}
                  className={[
                    "inline-flex w-full min-w-0 cursor-pointer flex-col items-center justify-center rounded-3xl text-center text-base font-semibold leading-snug text-ink whitespace-normal break-words sm:text-lg",
                    "focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus",
                    hasSymbol
                      ? "leafi-word-card min-h-32 gap-2 px-3 py-3"
                      : "leafi-tone-interactive min-h-24 gap-1.5 px-3 py-3",
                  ].join(" ")}
                >
                  {word.symbolId ? (
                    <span className="leafi-word-plate flex items-center justify-center rounded-2xl p-2">
                      <SymbolImage
                        key={word.symbolId}
                        src={getSymbolSrc(word.symbolId)}
                        className="h-14 w-14 shrink-0 object-contain sm:h-16 sm:w-16"
                      />
                    </span>
                  ) : isBasicsWordId(word.id) ? (
                    <BasicsWordIcon
                      id={word.id}
                      className="h-7 w-7 text-primary sm:h-8 sm:w-8"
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
