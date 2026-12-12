"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  NavIcon,
  SettingsIcon,
  type NavIconId,
} from "@/components/AppIcons";
import { BigButton } from "@/components/BigButton";
import { LeafiLogo } from "@/components/LeafiLogo";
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

  const navItems: readonly { href: string; label: string; icon: NavIconId }[] =
    [
      { href: "/", label: dictionary.nav.speakNow, icon: "speakNow" },
      { href: "/voz", label: dictionary.nav.myVoice, icon: "myVoice" },
      { href: "/pasaporte", label: dictionary.nav.passport, icon: "passport" },
    ];

  return (
    <header className="leafi-stable-chrome flex flex-col gap-2 sm:gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <LeafiLogo className="h-8 w-8 sm:h-9 sm:w-9" />
          <p className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
            {dictionary.app.name}
          </p>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
          <Link
            href="/ajustes"
            aria-current={isSettingsPage ? "page" : undefined}
            className={[
              "inline-flex min-h-16 min-w-0 max-w-full items-center justify-center gap-1.5 rounded-2xl px-3 py-2 text-center text-base leading-snug whitespace-normal break-words sm:gap-2 sm:px-4 sm:text-lg",
              "focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus",
              isSettingsPage
                ? "border-2 border-primary bg-primary font-bold text-on-primary underline decoration-2 underline-offset-4 leafi-button-shadow"
                : "leafi-card font-semibold text-ink hover:bg-surface-hover active:bg-surface-hover",
            ].join(" ")}
          >
            <SettingsIcon className="h-5 w-5" />
            <span>{dictionary.header.settings}</span>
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

      <nav aria-label={dictionary.nav.label} className="leafi-bottom-nav">
        <ul className="leafi-bottom-nav-list mx-auto grid max-w-4xl grid-cols-[repeat(auto-fit,minmax(min(100%,6.5rem),1fr))] gap-1.5 sm:gap-3">
          {navItems.map((item) => {
            const isCurrent = pathname === item.href;
            return (
              <li key={item.href} className="min-w-0">
                <Link
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={[
                    "inline-flex min-h-16 w-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-1.5 py-1.5 text-center text-sm leading-tight whitespace-normal break-words sm:flex-row sm:gap-2 sm:px-4 sm:py-2 sm:text-lg",
                    "focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus",
                    isCurrent
                      ? "border-2 border-primary bg-primary font-bold text-on-primary leafi-button-shadow hover:bg-primary-hover active:bg-primary-hover"
                      : "leafi-card font-semibold text-ink hover:bg-surface-hover active:bg-surface-hover",
                  ].join(" ")}
                >
                  <NavIcon id={item.icon} className="h-5 w-5 sm:h-6 sm:w-6" />
                  <span
                    className={
                      isCurrent
                        ? "underline decoration-2 underline-offset-4"
                        : undefined
                    }
                  >
                    {item.label}
                  </span>
                  {isCurrent ? (
                    <span
                      aria-hidden="true"
                      className="h-1 w-6 rounded-full bg-current sm:hidden"
                    />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
