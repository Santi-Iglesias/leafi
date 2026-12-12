"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { getDocumentTitle } from "@/lib/documentTitle";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function DocumentTitleSync() {
  const { locale } = useLocale();
  const pathname = usePathname();

  useEffect(() => {
    const expectedTitle = getDocumentTitle(pathname, locale);

    const syncTitle = () => {
      if (document.title !== expectedTitle) {
        document.title = expectedTitle;
      }
    };

    syncTitle();

    if (typeof MutationObserver === "undefined" || !document.head) {
      return;
    }

    // Re-apply if Next.js App Router updates <title> from static metadata after navigation.
    const observer = new MutationObserver(syncTitle);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
    };
  }, [locale, pathname]);

  return null;
}
