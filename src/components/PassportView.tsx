"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  hasAnySignalContent,
  normalizePassport,
  PASSPORT_SIGNAL_FIELDS,
  type PassportData,
} from "@/lib/passport";

export interface PassportViewProps {
  passport: PassportData;
  headingLevel?: "h1" | "h3";
}

export function PassportView({
  passport,
  headingLevel = "h3",
}: PassportViewProps) {
  const { dictionary } = useLocale();
  const normalized = normalizePassport(passport);
  const showSignals = hasAnySignalContent(normalized);

  const TitleTag = headingLevel;
  const SectionHeadingTag = headingLevel === "h1" ? "h2" : "h4";

  return (
    <article className="flex flex-col gap-4">
      <div className="rounded-2xl border-2 border-primary bg-surface p-5 sm:p-6">
        {normalized.name ? (
          <>
            <p className="text-sm font-semibold text-ink-muted sm:text-base">
              {dictionary.passport.fields.name.label}
            </p>
            <TitleTag className="mt-1 text-3xl font-bold leading-tight text-ink break-words sm:text-4xl">
              {normalized.name}
            </TitleTag>
          </>
        ) : (
          <TitleTag className="text-2xl font-bold leading-tight text-ink break-words sm:text-3xl">
            {dictionary.passport.view.defaultHeading}
          </TitleTag>
        )}
      </div>

      {normalized.avoid ? (
        <section className="rounded-2xl border-2 border-accent border-l-[0.5rem] bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 24 24"
              className="h-6 w-6 shrink-0 text-accent"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3L2 20h20L12 3z" />
              <line x1="12" y1="10" x2="12" y2="14" />
              <circle cx="12" cy="17.5" r="0.75" fill="currentColor" />
            </svg>
            <span className="inline-block rounded-md border-2 border-accent px-2 py-0.5 text-sm font-bold text-accent">
              {dictionary.passport.view.avoidBadge}
            </span>
            <SectionHeadingTag className="text-lg font-bold leading-snug text-ink break-words sm:text-xl">
              {dictionary.passport.fields.avoid.label}
            </SectionHeadingTag>
          </div>
          <p className="mt-3 text-lg font-semibold leading-relaxed text-ink whitespace-pre-line break-words sm:text-xl">
            {normalized.avoid}
          </p>
        </section>
      ) : null}

      {normalized.prefer ? (
        <section className="rounded-2xl border-2 border-border bg-surface p-5 sm:p-6">
          <SectionHeadingTag className="text-base font-bold leading-snug text-primary break-words sm:text-lg">
            {dictionary.passport.fields.prefer.label}
          </SectionHeadingTag>
          <p className="mt-2 text-lg leading-relaxed text-ink whitespace-pre-line break-words sm:text-xl">
            {normalized.prefer}
          </p>
        </section>
      ) : null}

      {normalized.helps ? (
        <section className="rounded-2xl border-2 border-border bg-surface p-5 sm:p-6">
          <SectionHeadingTag className="text-base font-bold leading-snug text-primary break-words sm:text-lg">
            {dictionary.passport.fields.helps.label}
          </SectionHeadingTag>
          <p className="mt-2 text-lg leading-relaxed text-ink whitespace-pre-line break-words sm:text-xl">
            {normalized.helps}
          </p>
        </section>
      ) : null}

      {showSignals ? (
        <section className="rounded-2xl border-2 border-border bg-surface p-5 sm:p-6">
          <SectionHeadingTag className="text-base font-bold leading-snug text-primary break-words sm:text-lg">
            {dictionary.passport.view.signalsHeading}
          </SectionHeadingTag>
          <dl className="mt-3 grid grid-cols-1 gap-3 min-[24rem]:grid-cols-2">
            {PASSPORT_SIGNAL_FIELDS.map((field) => {
              const value = normalized[field];
              if (!value) {
                return null;
              }
              return (
                <div
                  key={field}
                  className="rounded-xl border-2 border-border bg-canvas p-3.5"
                >
                  <dt className="text-sm font-bold text-primary break-words sm:text-base">
                    {dictionary.passport.view.signalLabels[field]}
                  </dt>
                  <dd className="mt-1 text-lg font-semibold leading-snug text-ink whitespace-pre-line break-words">
                    {value}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      ) : null}

      {normalized.note ? (
        <section className="rounded-2xl border-2 border-border bg-surface p-5 sm:p-6">
          <SectionHeadingTag className="text-base font-bold leading-snug text-primary break-words sm:text-lg">
            {dictionary.passport.fields.note.label}
          </SectionHeadingTag>
          <p className="mt-2 text-lg leading-relaxed text-ink whitespace-pre-line break-words sm:text-xl">
            {normalized.note}
          </p>
        </section>
      ) : null}
    </article>
  );
}
