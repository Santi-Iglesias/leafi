export interface LeafiLogoProps {
  className?: string;
}

export function LeafiLogo({ className = "h-8 w-8" }: LeafiLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      className={["shrink-0", className].filter(Boolean).join(" ")}
    >
      {/* Leaf silhouette whose lower-left tip forms a speech bubble tail. */}
      <path
        d="M5 34 Q8 30 9 26 C6 15 16 5 33 6 C35 21 26 32 13 31 Q9 33.5 5 34 Z"
        fill="var(--color-leafi-primary)"
      />
      <path
        d="M31 8 Q27.5 11.5 25.5 13.5"
        fill="none"
        stroke="var(--color-leafi-on-primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle
        cx="15"
        cy="20"
        r="2.1"
        fill="var(--color-leafi-on-primary)"
      />
      <circle
        cx="20.5"
        cy="20"
        r="2.1"
        fill="var(--color-leafi-accent-soft)"
      />
      <circle
        cx="26"
        cy="20"
        r="2.1"
        fill="var(--color-leafi-on-primary)"
      />
    </svg>
  );
}
