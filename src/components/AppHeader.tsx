"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BigButton } from "@/components/BigButton";
import { useLocale } from "@/lib/i18n/LocaleProvider";

function normalizePathname(pathname: string | null): string {
  if (!pathname || pathname === "/") {
    return "/";
  }
  return pathname.replace(/\/+$/, "") || "/";
}

export function AppHeader() {
  const { dictionary, toggleLocale } = useLocale();
  const pathname = normalizePathname(usePathname());
  const isSettingsPage = pathname === "/ajustes";

  const navItems = [
    { href: "/", label: dictionary.nav.speakNow },
    { href: "/voz", label: dictionary.nav.myVoice },
    { href: "/pasaporte", label: dictionary.nav.passport },
  ] as const;

  return (
    <header className="leafi-stable-chrome flex flex-col gap-2 sm:gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
          {dictionary.app.name}
        </p>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Link
            href="/ajustes"
            aria-current={isSettingsPage ? "page" : undefined}
            className={[
              "inline-flex min-h-16 min-w-0 max-w-full items-center justify-center rounded-xl border-2 px-3 py-2 text-center text-base leading-snug whitespace-normal break-words sm:px-4 sm:text-lg",
              "focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus",
              isSettingsPage
                ? "border-primary bg-primary font-bold text-on-primary underline decoration-2 underline-offset-4"
                : "border-border bg-surface font-semibold text-ink hover:bg-surface-hover active:bg-surface-hover",
            ].join(" ")}
          >
            {dictionary.header.settings}
          </Link>
          <BigButton
            variant="secondary"
            onClick={toggleLocale}
            aria-label={dictionary.header.switchLanguageLabel}
            className="max-w-full px-3 py-2 sm:px-4"
          >
            {dictionary.header.switchLanguage}
          </BigButton>
        </div>
      </div>

      <nav aria-label={dictionary.nav.label}>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,6rem),1fr))] gap-1.5 sm:gap-3">
          {navItems.map((item) => {
            const isCurrent = pathname === item.href;
            return (
              <li key={item.href} className="min-w-0">
                <Link
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={[
                    "inline-flex min-h-16 w-full min-w-0 items-center justify-center rounded-xl border-2 px-1.5 py-2 text-center text-base leading-snug whitespace-normal break-words sm:px-3 sm:text-lg",
                    "focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus",
                    isCurrent
                      ? "border-primary bg-primary font-bold text-on-primary underline decoration-2 underline-offset-4"
                      : "border-border bg-surface font-semibold text-ink hover:bg-surface-hover active:bg-surface-hover",
                  ].join(" ")}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
