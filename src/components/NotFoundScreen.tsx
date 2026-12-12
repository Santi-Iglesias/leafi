"use client";

import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { MAIN_CONTENT_ID } from "@/lib/skipToContent";

export function NotFoundScreen() {
  const { dictionary } = useLocale();

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-3 px-3 py-2 sm:gap-5 sm:px-6 sm:py-5">
      <AppHeader />

      <main
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className="flex min-w-0 flex-1 flex-col justify-center py-4"
      >
        <section className="flex min-w-0 flex-col gap-4 rounded-2xl border-2 border-border bg-surface p-5 sm:p-6">
          <h1 className="text-2xl font-bold leading-tight text-ink break-words sm:text-3xl">
            {dictionary.notFound.heading}
          </h1>
          <p className="text-base leading-relaxed text-ink-muted break-words sm:text-lg">
            {dictionary.notFound.description}
          </p>
          <div className="pt-1">
            <Link
              href="/"
              className="inline-flex min-h-16 w-full min-w-0 items-center justify-center rounded-xl border-2 border-primary bg-primary px-5 py-3 text-center text-base font-semibold leading-snug text-on-primary whitespace-normal break-words hover:bg-primary-hover active:bg-primary-hover focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus sm:w-auto sm:text-lg"
            >
              {dictionary.notFound.backToSpeakNow}
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
