"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BigButton } from "@/components/BigButton";
import { LeafiLogo } from "@/components/LeafiLogo";
import { PassportView } from "@/components/PassportView";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { PassportData } from "@/lib/passport";
import {
  decodePassportFromHash,
  type DecodePassportErrorReason,
} from "@/lib/passportLink";
import { MAIN_CONTENT_ID } from "@/lib/skipToContent";

type SharedViewState =
  | { status: "reading" }
  | { status: "ready"; passport: PassportData }
  | { status: "error"; reason: DecodePassportErrorReason };

export function SharedPassportScreen() {
  const { dictionary, toggleLocale } = useLocale();
  const [state, setState] = useState<SharedViewState>({ status: "reading" });

  useEffect(() => {
    // Only read location.hash; never read or write passport or voice localStorage here.
    const updateFromHash = () => {
      const result = decodePassportFromHash(window.location.hash);
      if (result.ok) {
        setState({ status: "ready", passport: result.passport });
      } else {
        setState({ status: "error", reason: result.reason });
      }
    };

    updateFromHash();
    window.addEventListener("hashchange", updateFromHash);
    return () => {
      window.removeEventListener("hashchange", updateFromHash);
    };
  }, []);

  const getErrorMessage = (reason: DecodePassportErrorReason): string => {
    switch (reason) {
      case "missing":
      case "empty":
        return dictionary.passport.shared.errorMissing;
      case "unsupported_version":
        return dictionary.passport.shared.errorUnsupportedVersion;
      default:
        return dictionary.passport.shared.errorInvalid;
    }
  };

  return (
    <div className="leafi-app-shell mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-5">
      <header className="leafi-stable-chrome flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <LeafiLogo className="h-8 w-8 sm:h-9 sm:w-9" />
          <p className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
            {dictionary.app.name}
          </p>
        </div>
        <BigButton
          variant="secondary"
          onClick={toggleLocale}
          aria-label={dictionary.header.switchLanguageLabel}
          className="px-4 py-2"
        >
          {dictionary.header.switchLanguage}
        </BigButton>
      </header>

      <main
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className="flex flex-1 flex-col gap-4"
      >
        {state.status === "reading" ? (
          <p className="leafi-card rounded-3xl p-5 text-lg font-medium text-ink-muted">
            {dictionary.passport.shared.reading}
          </p>
        ) : state.status === "ready" ? (
          <PassportView passport={state.passport} headingLevel="h1" />
        ) : (
          <section
            role="alert"
            className="leafi-tone-peach leafi-tone-card flex flex-col gap-3 rounded-3xl border-2 border-accent border-l-[0.5rem] p-5 sm:p-6"
          >
            <h1 className="text-2xl font-bold leading-snug text-ink break-words sm:text-3xl">
              {dictionary.passport.shared.errorHeading}
            </h1>
            <p className="text-lg leading-relaxed text-ink break-words">
              {getErrorMessage(state.reason)}
            </p>
          </section>
        )}
      </main>

      <footer className="border-t border-border-soft pt-4 pb-2">
        <Link
          href="/pasaporte"
          className="leafi-card inline-flex min-h-16 w-full items-center justify-center rounded-2xl px-5 py-3 text-center text-base font-semibold leading-snug text-ink whitespace-normal break-words hover:bg-surface-hover active:bg-surface-hover focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus sm:text-lg"
        >
          {dictionary.passport.shared.createMine}
        </Link>
      </footer>
    </div>
  );
}
