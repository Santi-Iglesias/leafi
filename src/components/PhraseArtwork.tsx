"use client";

import { PhraseIcon } from "@/components/AppIcons";
import { SymbolImage } from "@/components/SymbolImage";
import type { PhraseId } from "@/lib/phrases";
import { PHRASE_VISUALS } from "@/lib/visuals";
import { getSymbolSrc } from "@/lib/vocabulary";

export interface PhraseArtworkProps {
  phraseId: PhraseId;
  className?: string;
}

export function PhraseArtwork({
  phraseId,
  className = "h-10 w-10 sm:h-12 sm:w-12",
}: PhraseArtworkProps) {
  const { artwork } = PHRASE_VISUALS[phraseId];

  if (artwork.kind === "symbol") {
    return (
      <SymbolImage
        key={artwork.symbolId}
        src={getSymbolSrc(artwork.symbolId)}
        className={["shrink-0 object-contain", className]
          .filter(Boolean)
          .join(" ")}
      />
    );
  }

  return <PhraseIcon id={artwork.iconId} className={className} />;
}
