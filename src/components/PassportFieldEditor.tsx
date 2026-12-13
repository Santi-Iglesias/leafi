"use client";

import { useId } from "react";
import { BigButton } from "@/components/BigButton";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  appendSuggestion,
  canAppendSuggestion,
  isSuggestionField,
  PASSPORT_FIELD_LIMITS,
  type PassportField,
} from "@/lib/passport";

export interface PassportFieldEditorProps {
  field: PassportField;
  value: string;
  onChange: (field: PassportField, nextValue: string) => void;
}

export function PassportFieldEditor({
  field,
  value,
  onChange,
}: PassportFieldEditorProps) {
  const { dictionary } = useLocale();
  const inputId = useId();
  const exampleId = useId();
  const counterId = useId();

  const limit = PASSPORT_FIELD_LIMITS[field];
  const isLongField = limit > 40;
  const fieldCopy = dictionary.passport.fields[field];
  const suggestions = isSuggestionField(field)
    ? dictionary.passport.suggestions[field]
    : null;

  const handleSuggestionClick = (suggestion: string) => {
    const result = appendSuggestion(value, suggestion, limit);
    if (result.added) {
      onChange(field, result.value);
    }
  };

  const sharedInputClassName =
    "w-full rounded-xl border-2 border-border bg-surface px-4 py-3 text-lg text-ink focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus";

  return (
    <div className="flex flex-col gap-2 rounded-2xl border-2 border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-lg font-bold leading-snug text-ink break-words"
        >
          {fieldCopy.label}
        </label>
        <span
          id={counterId}
          className="text-sm font-semibold text-ink-muted tabular-nums"
        >
          {value.length} {dictionary.passport.charactersLimitSeparator} {limit}
        </span>
      </div>

      <p
        id={exampleId}
        className="text-sm leading-relaxed text-ink-muted break-words sm:text-base"
      >
        {fieldCopy.example}
      </p>

      {isLongField ? (
        <textarea
          id={inputId}
          rows={3}
          value={value}
          maxLength={limit}
          aria-describedby={`${exampleId} ${counterId}`}
          onChange={(event) => onChange(field, event.target.value)}
          className={`${sharedInputClassName} min-h-24 resize-y leading-relaxed`}
        />
      ) : (
        <input
          id={inputId}
          type="text"
          value={value}
          maxLength={limit}
          aria-describedby={`${exampleId} ${counterId}`}
          onChange={(event) => onChange(field, event.target.value)}
          className={`${sharedInputClassName} min-h-16`}
        />
      )}

      {suggestions ? (
        <div
          role="group"
          aria-label={`${dictionary.passport.suggestionsGroupLabel}: ${fieldCopy.label}`}
          className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2"
        >
          {suggestions.map((suggestion) => {
            const canAdd = canAppendSuggestion(value, suggestion, limit);
            return (
              <BigButton
                key={suggestion}
                variant="secondary"
                disabled={!canAdd}
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full px-3 py-2 text-base"
              >
                {suggestion}
              </BigButton>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
