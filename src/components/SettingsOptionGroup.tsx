"use client";

export interface SettingsOption<T extends string> {
  value: T;
  label: string;
}

export interface SettingsOptionGroupProps<T extends string> {
  options: readonly SettingsOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
  labelledBy: string;
}

export function SettingsOptionGroup<T extends string>({
  options,
  selectedValue,
  onSelect,
  labelledBy,
}: SettingsOptionGroupProps<T>) {
  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9.5rem),1fr))] gap-2.5"
    >
      {options.map((option) => {
        const isSelected = option.value === selectedValue;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(option.value)}
            className={[
              "inline-flex min-h-16 w-full min-w-0 cursor-pointer items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-center text-base leading-snug whitespace-normal break-words sm:px-4 sm:text-lg",
              "focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus",
              isSelected
                ? "border-2 border-primary bg-primary font-bold text-on-primary underline decoration-2 underline-offset-4 leafi-button-shadow hover:bg-primary-hover active:bg-primary-hover"
                : "leafi-tray font-semibold text-ink hover:bg-surface-hover active:bg-surface-hover",
            ].join(" ")}
          >
            {isSelected ? (
              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 24 24"
                className="h-5 w-5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : null}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
