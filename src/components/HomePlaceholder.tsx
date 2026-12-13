"use client";

import { BigButton } from "@/components/BigButton";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function HomePlaceholder() {
  const { dictionary, toggleLocale } = useLocale();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center gap-8 px-6 py-12">
      <header className="flex flex-col gap-3">
        <h1 className="text-4xl font-bold tracking-tight text-primary break-words sm:text-5xl">
          {dictionary.app.name}
        </h1>
        <p className="text-2xl font-semibold leading-snug text-ink break-words">
          {dictionary.app.tagline}
        </p>
      </header>

      <div className="rounded-2xl border-2 border-border border-l-4 border-l-accent bg-surface p-6">
        <p className="text-lg leading-relaxed text-ink break-words">
          {dictionary.home.buildingNotice}
        </p>
      </div>

      <div>
        <BigButton
          variant="primary"
          onClick={toggleLocale}
          className="w-full sm:w-auto"
        >
          {dictionary.home.switchLanguage}
        </BigButton>
      </div>
    </main>
  );
}
