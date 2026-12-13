export const PASSPORT_FIELDS = [
  "name",
  "prefer",
  "helps",
  "avoid",
  "yes",
  "no",
  "dontKnow",
  "pause",
  "note",
] as const;

export type PassportField = (typeof PASSPORT_FIELDS)[number];

export const PASSPORT_SIGNAL_FIELDS = [
  "yes",
  "no",
  "dontKnow",
  "pause",
] as const;

export type PassportSignalField = (typeof PASSPORT_SIGNAL_FIELDS)[number];

export const PASSPORT_SUGGESTION_FIELDS = [
  "prefer",
  "helps",
  "avoid",
] as const;

export type PassportSuggestionField =
  (typeof PASSPORT_SUGGESTION_FIELDS)[number];

export const PASSPORT_FIELD_LIMITS: Record<PassportField, number> = {
  name: 40,
  prefer: 140,
  helps: 140,
  avoid: 140,
  yes: 40,
  no: 40,
  dontKnow: 40,
  pause: 40,
  note: 140,
};

export type PassportData = Record<PassportField, string>;

export type AppendSuggestionResult =
  | { value: string; added: true }
  | { value: string; added: false; reason: "empty" | "already_present" | "too_long" };

export function createEmptyPassport(): PassportData {
  return {
    name: "",
    prefer: "",
    helps: "",
    avoid: "",
    yes: "",
    no: "",
    dontKnow: "",
    pause: "",
    note: "",
  };
}

export function normalizePassport(passport: PassportData): PassportData {
  return {
    name: passport.name.trim(),
    prefer: passport.prefer.trim(),
    helps: passport.helps.trim(),
    avoid: passport.avoid.trim(),
    yes: passport.yes.trim(),
    no: passport.no.trim(),
    dontKnow: passport.dontKnow.trim(),
    pause: passport.pause.trim(),
    note: passport.note.trim(),
  };
}

export function hasAnyPassportContent(passport: PassportData): boolean {
  return PASSPORT_FIELDS.some((field) => passport[field].trim().length > 0);
}

export function hasAnySignalContent(passport: PassportData): boolean {
  return PASSPORT_SIGNAL_FIELDS.some(
    (field) => passport[field].trim().length > 0,
  );
}

export function isSuggestionField(
  field: PassportField,
): field is PassportSuggestionField {
  return field === "prefer" || field === "helps" || field === "avoid";
}

export function appendSuggestion(
  currentValue: string,
  suggestion: string,
  maxLength: number,
): AppendSuggestionResult {
  const cleanSuggestion = suggestion.trim();
  if (cleanSuggestion.length === 0) {
    return { value: currentValue, added: false, reason: "empty" };
  }

  const normalizedCurrent = currentValue.toLocaleLowerCase();
  const normalizedSuggestion = cleanSuggestion.toLocaleLowerCase();
  if (normalizedCurrent.includes(normalizedSuggestion)) {
    return { value: currentValue, added: false, reason: "already_present" };
  }

  const trimmedCurrent = currentValue.trim();
  let candidate: string;
  if (trimmedCurrent.length === 0) {
    candidate = cleanSuggestion;
  } else if (/[.,;:!?]$/.test(trimmedCurrent)) {
    candidate = `${trimmedCurrent} ${cleanSuggestion}`;
  } else {
    candidate = `${trimmedCurrent}. ${cleanSuggestion}`;
  }

  if (candidate.length > maxLength) {
    return { value: currentValue, added: false, reason: "too_long" };
  }

  return { value: candidate, added: true };
}

export function canAppendSuggestion(
  currentValue: string,
  suggestion: string,
  maxLength: number,
): boolean {
  return appendSuggestion(currentValue, suggestion, maxLength).added;
}
