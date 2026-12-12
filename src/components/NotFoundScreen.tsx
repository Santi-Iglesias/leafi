"use client";

import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { LeafiLogo } from "@/components/LeafiLogo";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { MAIN_CONTENT_ID } from "@/lib/skipToContent";

export function NotFoundScreen() {
  const { dictionary } = useLocale();

  return (
    <div className="leafi-app-shell leafi-app-shell-with-nav mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-3 sm:gap-5">
      <AppHeader />

      <main
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className="flex min-w-0 flex-1 flex-col justify-center py-4"
      >
        <section className="leafi-card flex min-w-0 flex-col gap-4 rounded-3xl p-5 sm:p-7">
          <div className="leafi-tone-sage leafi-tone-card flex h-14 w-14 items-center justify-center rounded-2xl">
            <LeafiLogo className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-bold leading-tight text-ink break-words sm:text-3xl">
            {dictionary.notFound.heading}
          </h1>
          <p className="text-base leading-relaxed text-ink-muted break-words sm:text-lg">
            {dictionary.notFound.description}
          </p>
          <div className="pt-1">
            <Link
              href="/"
              className="inline-flex min-h-16 w-full min-w-0 items-center justify-center rounded-2xl border-2 border-primary bg-primary px-5 py-3 text-center text-base font-semibold leading-snug text-on-primary whitespace-normal break-words leafi-button-shadow hover:bg-primary-hover active:bg-primary-hover focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus sm:w-auto sm:text-lg"
            >
              {dictionary.notFound.backToSpeakNow}
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
