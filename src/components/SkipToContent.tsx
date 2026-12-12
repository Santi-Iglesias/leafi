"use client";

import type { MouseEvent } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { focusMainContent, MAIN_CONTENT_ID } from "@/lib/skipToContent";

export function SkipToContent() {
  const { dictionary } = useLocale();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Prevent hash navigation so /p preserves the passport payload stored in location.hash.
    event.preventDefault();
    focusMainContent();
  };

  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      onClick={handleClick}
      className="leafi-skip-link rounded-2xl border-primary bg-primary text-center text-base font-bold leading-snug text-on-primary leafi-button-shadow break-words sm:text-lg focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus"
    >
      {dictionary.app.skipToContent}
    </a>
  );
}
