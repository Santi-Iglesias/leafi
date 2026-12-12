"use client";

import { useId } from "react";
import { BigButton } from "@/components/BigButton";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatMessage, type FavoriteMessage } from "@/lib/voiceBoard";

export interface FavoritesSectionProps {
  favorites: readonly FavoriteMessage[];
  editingFavoriteId: string | null;
  onSpeakFavorite: (
    favorite: FavoriteMessage,
    trigger: HTMLButtonElement,
  ) => void;
  onEditFavorite: (favorite: FavoriteMessage) => void;
  onDeleteFavorite: (
    favorite: FavoriteMessage,
    trigger: HTMLButtonElement,
  ) => void;
}

export function FavoritesSection({
  favorites,
  editingFavoriteId,
  onSpeakFavorite,
  onEditFavorite,
  onDeleteFavorite,
}: FavoritesSectionProps) {
  const { locale, dictionary } = useLocale();
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2
        id={headingId}
        className="text-xl font-bold tracking-tight text-ink sm:text-2xl"
      >
        {dictionary.voice.favorites.heading}
      </h2>

      {favorites.length === 0 ? (
        <p className="rounded-xl border-2 border-border bg-surface p-4 text-base leading-relaxed text-ink-muted break-words">
          {dictionary.voice.favorites.empty}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {favorites.map((favorite) => {
            const text = formatMessage(favorite.tokens, locale);
            const isEditing = editingFavoriteId === favorite.id;

            return (
              <li
                key={favorite.id}
                className={[
                  "flex flex-col gap-2 rounded-xl border-2 bg-surface p-2.5",
                  isEditing
                    ? "border-primary border-l-4 border-l-accent"
                    : "border-border",
                ].join(" ")}
              >
                <BigButton
                  variant="secondary"
                  onClick={(event) =>
                    onSpeakFavorite(favorite, event.currentTarget)
                  }
                  aria-label={`${dictionary.voice.favorites.speakPrefix} ${text}`}
                  className="w-full justify-start text-left"
                >
                  {text}
                </BigButton>

                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2">
                  <BigButton
                    variant="secondary"
                    onClick={() => onEditFavorite(favorite)}
                    aria-label={`${dictionary.voice.favorites.editPrefix} ${text}`}
                    className="w-full px-3 py-2"
                  >
                    {dictionary.voice.favorites.edit}
                  </BigButton>
                  <BigButton
                    variant="secondary"
                    onClick={(event) =>
                      onDeleteFavorite(favorite, event.currentTarget)
                    }
                    aria-label={`${dictionary.voice.favorites.deletePrefix} ${text}`}
                    className="w-full px-3 py-2"
                  >
                    {dictionary.voice.favorites.delete}
                  </BigButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
