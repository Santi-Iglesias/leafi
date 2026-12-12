import type {
  BasicsWordId,
  CategoryIconId,
  PhraseIconId,
} from "@/lib/visuals";

export type NavIconId = "speakNow" | "myVoice" | "passport";

interface IconProps {
  className?: string;
}

export function NavIcon({
  id,
  className = "h-6 w-6",
}: IconProps & { id: NavIconId }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["shrink-0", className].filter(Boolean).join(" ")}
    >
      {id === "speakNow" ? (
        <>
          <path d="M3.5 6.5A3.5 3.5 0 0 1 7 3h7a3.5 3.5 0 0 1 3.5 3.5v4.5A3.5 3.5 0 0 1 14 14.5H9.5l-4 3.5v-3.5H7A3.5 3.5 0 0 1 3.5 11V6.5Z" />
          <path d="M20 7.2a3.8 3.8 0 0 1 0 5.6" />
        </>
      ) : id === "myVoice" ? (
        <>
          <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
          <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
        </>
      ) : (
        <>
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <circle cx="9" cy="10" r="2" />
          <path d="M6.2 15.6c.7-1.5 1.8-2.3 2.8-2.3s2.1.8 2.8 2.3" />
          <path d="M14.5 9.5h3.5" />
          <path d="M14.5 13h3.5" />
        </>
      )}
    </svg>
  );
}

export function SettingsIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["shrink-0", className].filter(Boolean).join(" ")}
    >
      <path d="M4 8h4" />
      <path d="M12.5 8H20" />
      <circle cx="10.25" cy="8" r="2.25" />
      <path d="M4 16h7.5" />
      <path d="M16 16h4" />
      <circle cx="13.75" cy="16" r="2.25" />
    </svg>
  );
}

export function SpeakerIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["shrink-0", className].filter(Boolean).join(" ")}
    >
      <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
      <path d="M16.5 9.2a4 4 0 0 1 0 5.6" />
      <path d="M19.2 6.8a7.4 7.4 0 0 1 0 10.4" />
    </svg>
  );
}

export function BackspaceIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["shrink-0", className].filter(Boolean).join(" ")}
    >
      <path d="M20 6H9.5L4 12l5.5 6H20a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 20 6Z" />
      <path d="M12.5 9.5l5 5" />
      <path d="M17.5 9.5l-5 5" />
    </svg>
  );
}

export function PhraseHelperIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["shrink-0", className].filter(Boolean).join(" ")}
    >
      <path d="M4 6.5A3.5 3.5 0 0 1 7.5 3h9A3.5 3.5 0 0 1 20 6.5v6A3.5 3.5 0 0 1 16.5 16H11l-4.5 4v-4H7.5A3.5 3.5 0 0 1 4 12.5v-6Z" />
      <path d="M8.5 8.5h7" />
      <path d="M8.5 12h4.5" />
    </svg>
  );
}

export function CategoryIcon({
  id,
  className = "h-6 w-6",
}: IconProps & { id: CategoryIconId }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["shrink-0", className].filter(Boolean).join(" ")}
    >
      {id === "basics" ? (
        <>
          <path d="M4 6.5A3.5 3.5 0 0 1 7.5 3h9A3.5 3.5 0 0 1 20 6.5v6A3.5 3.5 0 0 1 16.5 16H11l-4.5 4v-4H7.5A3.5 3.5 0 0 1 4 12.5v-6Z" />
          <circle cx="9.2" cy="9.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="12" cy="9.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.8" cy="9.5" r="0.9" fill="currentColor" stroke="none" />
        </>
      ) : (
        <path d="M12 3.5l2.5 5.1 5.6.8-4 4 .9 5.6-5-2.6-5 2.6.9-5.6-4-4 5.6-.8L12 3.5Z" />
      )}
    </svg>
  );
}

export function BasicsWordIcon({
  id,
  className = "h-8 w-8",
}: IconProps & { id: BasicsWordId }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["shrink-0", className].filter(Boolean).join(" ")}
    >
      {id === "want" ? (
        <>
          <path d="M7 11.5V20H4.5A1.5 1.5 0 0 1 3 18.5V13a1.5 1.5 0 0 1 1.5-1.5H7Z" />
          <path d="M7 11.5l3.2-6.4A1.8 1.8 0 0 1 13.5 6v4h4.8a2 2 0 0 1 1.9 2.5l-1.3 5.2A2.5 2.5 0 0 1 16.5 20H7" />
        </>
      ) : id === "dontWant" ? (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M6.2 6.2l11.6 11.6" />
        </>
      ) : id === "yes" ? (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M8.2 12.4l2.5 2.6 5.3-5.6" />
        </>
      ) : id === "no" ? (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M9 9l6 6" />
          <path d="M15 9l-6 6" />
        </>
      ) : id === "more" ? (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 8v8" />
          <path d="M8 12h8" />
        </>
      ) : id === "please" ? (
        <path d="M12 3.5l2.2 4.8 5.3.7-3.9 3.7 1 5.3-4.6-2.5L7.4 18l1-5.3L4.5 9l5.3-.7L12 3.5Z" />
      ) : id === "thankYou" ? (
        <path d="M12 20s-6.8-4.5-8.5-8.5A4.8 4.8 0 0 1 12 6.7a4.8 4.8 0 0 1 8.5 4.8C18.8 15.5 12 20 12 20Z" />
      ) : (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="9.2" cy="10.2" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.8" cy="10.2" r="0.9" fill="currentColor" stroke="none" />
          <path d="M8.8 14.5c1 1.4 2.1 2 3.2 2s2.2-.6 3.2-2" />
        </>
      )}
    </svg>
  );
}

export function PhraseIcon({
  id,
  className = "h-10 w-10",
}: IconProps & { id: PhraseIconId }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["shrink-0", className].filter(Boolean).join(" ")}
    >
      {id === "help" ? (
        <>
          <path d="M10.5 18.5v-7a1.5 1.5 0 0 1 3 0v4.5" />
          <path d="M13.5 16V9.5a1.5 1.5 0 0 1 3 0V16" />
          <path d="M16.5 16v-5.5a1.5 1.5 0 0 1 3 0v6" />
          <path d="M19.5 16.5v-4a1.5 1.5 0 0 1 3 0V19a7.5 7.5 0 0 1-7.5 7.5h-1a6.5 6.5 0 0 1-5.8-3.6l-1.9-3.7a1.6 1.6 0 0 1 2.7-1.7l1.5 1.9" />
          <path d="M6.5 9.2C7.6 7.3 9.2 6 11 5.2" />
          <path d="M25.5 9.2C24.4 7.3 22.8 6 21 5.2" />
        </>
      ) : id === "pain" ? (
        <>
          <path d="M16 4.5l2.2 5.4 5.8-1.6-2.6 5.2 5.1 2.5-5.1 2.5 2.6 5.2-5.8-1.6L16 27.5l-2.2-5.4-5.8 1.6 2.6-5.2L5.5 16l5.1-2.5L8 8.3l5.8 1.6L16 4.5Z" />
          <path d="M16 11.5v5" />
          <circle cx="16" cy="20" r="1.2" fill="currentColor" stroke="none" />
        </>
      ) : id === "notUnderstood" ? (
        <>
          <path d="M7.5 16a8.5 8.5 0 1 0 2.5-6l-2.5 2.5" />
          <path d="M7.5 8v4.5H12" />
          <path d="M14 13.4a2.4 2.4 0 0 1 4.4 1c0 1.5-2 1.9-2 3.1" />
          <circle cx="16.4" cy="20.4" r="1.1" fill="currentColor" stroke="none" />
        </>
      ) : id === "moreTime" ? (
        <>
          <circle cx="16" cy="16" r="10.5" />
          <path d="M16 10v6l4.2 2.5" />
        </>
      ) : id === "cold" ? (
        <>
          <path d="M16 5v22" />
          <path d="M6.5 10.5l19 11" />
          <path d="M25.5 10.5l-19 11" />
          <path d="M13.5 7.5L16 10l2.5-2.5" />
          <path d="M13.5 24.5L16 22l2.5 2.5" />
          <path d="M8 14l2.5-1.5L9.5 10" />
          <path d="M24 18l-2.5 1.5 1 2.5" />
          <path d="M22.5 10l-1 2.5L24 14" />
          <path d="M9.5 22l1-2.5L8 18" />
        </>
      ) : id === "hot" ? (
        <>
          <circle cx="16" cy="16" r="5.5" />
          <path d="M16 5v3" />
          <path d="M16 24v3" />
          <path d="M5 16h3" />
          <path d="M24 16h3" />
          <path d="M8.2 8.2l2.2 2.2" />
          <path d="M21.6 21.6l2.2 2.2" />
          <path d="M23.8 8.2l-2.2 2.2" />
          <path d="M10.4 21.6l-2.2 2.2" />
        </>
      ) : id === "uncomfortable" ? (
        <>
          <circle cx="16" cy="16" r="10.5" />
          <circle cx="12.5" cy="13.5" r="1.3" fill="currentColor" stroke="none" />
          <circle cx="19.5" cy="13.5" r="1.3" fill="currentColor" stroke="none" />
          <path d="M10.8 20.2c1.2-1.5 2.4-1.5 3.5 0s2.3 1.5 3.4 0 2.3-1.5 3.5 0" />
        </>
      ) : (
        <>
          <path d="M6 7.5A3.5 3.5 0 0 1 9.5 4h13A3.5 3.5 0 0 1 26 7.5v10a3.5 3.5 0 0 1-3.5 3.5H14l-5.5 4.5V21H9.5A3.5 3.5 0 0 1 6 17.5v-10Z" />
          <path d="M13.6 10.2a2.6 2.6 0 0 1 5 1c0 1.7-2.2 2.1-2.2 3.4" />
          <circle cx="16.4" cy="17.8" r="1.1" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  );
}
