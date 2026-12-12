"use client";

import { useEffect, useId, useState } from "react";
import { BigButton } from "@/components/BigButton";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  getPwaSnapshot,
  initializePwa,
  subscribePwaState,
  triggerInstallPrompt,
  type PwaSnapshot,
} from "@/lib/pwa";

const INITIAL_SNAPSHOT: PwaSnapshot = {
  offlineStatus: "checking",
  installState: "unavailable",
  isPrompting: false,
};

export function PhoneUsageSection() {
  const { dictionary } = useLocale();
  const [snapshot, setSnapshot] = useState<PwaSnapshot>(INITIAL_SNAPSHOT);
  const headingId = useId();

  useEffect(() => {
    initializePwa();
    setSnapshot(getPwaSnapshot());
    return subscribePwaState(() => {
      setSnapshot(getPwaSnapshot());
    });
  }, []);

  const copy = dictionary.settings.phoneUsage;
  const offlineStatusText = copy.offlineStatus[snapshot.offlineStatus];
  const offlineBorderClass =
    snapshot.offlineStatus === "active"
      ? "border-primary border-l-4"
      : snapshot.offlineStatus === "unsupported" ||
          snapshot.offlineStatus === "inactive"
        ? "border-border border-l-4 border-l-accent"
        : "border-border";

  return (
    <section
      aria-labelledby={headingId}
      className="flex min-w-0 flex-col gap-3 rounded-2xl border-2 border-border bg-surface p-4 sm:p-5"
    >
      <h2
        id={headingId}
        className="text-xl font-bold leading-snug text-ink break-words sm:text-2xl"
      >
        {copy.heading}
      </h2>

      <p
        role="status"
        className={[
          "rounded-xl border-2 bg-canvas px-4 py-3 text-base font-semibold leading-relaxed text-ink break-words",
          offlineBorderClass,
        ].join(" ")}
      >
        {offlineStatusText}
      </p>

      {snapshot.installState === "installed" ? (
        <p className="rounded-xl border-2 border-primary border-l-4 bg-canvas px-4 py-3 text-base font-medium leading-relaxed text-ink break-words">
          {copy.alreadyInstalled}
        </p>
      ) : null}

      {snapshot.installState === "prompt" ? (
        <BigButton
          variant="primary"
          disabled={snapshot.isPrompting}
          onClick={() => {
            void triggerInstallPrompt();
          }}
          className="w-full sm:w-auto sm:self-start"
        >
          {copy.installButton}
        </BigButton>
      ) : null}

      {snapshot.installState === "ios" ? (
        <p className="rounded-xl border-2 border-border bg-canvas px-4 py-3 text-base font-medium leading-relaxed text-ink break-words">
          {copy.iosInstructions}
        </p>
      ) : null}

      <p className="rounded-xl border-2 border-border border-l-4 border-l-accent bg-canvas px-4 py-3 text-base leading-relaxed text-ink break-words">
        {copy.offlineVoiceNotice}
      </p>
    </section>
  );
}
