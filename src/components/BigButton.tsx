import type { ComponentPropsWithRef } from "react";

export type BigButtonVariant = "primary" | "secondary" | "accent";

export interface BigButtonProps extends ComponentPropsWithRef<"button"> {
  variant?: BigButtonVariant;
}

const VARIANT_CLASSES: Record<BigButtonVariant, string> = {
  primary:
    "border-2 border-primary bg-primary text-on-primary leafi-button-shadow hover:bg-primary-hover active:bg-primary-hover",
  secondary:
    "leafi-card text-ink hover:bg-surface-hover active:bg-surface-hover",
  accent:
    "border-2 border-accent bg-accent text-on-accent leafi-button-shadow hover:bg-accent-hover active:bg-accent-hover",
};

export function BigButton({
  variant = "primary",
  type = "button",
  className = "",
  children,
  ...props
}: BigButtonProps) {
  const classes = [
    "inline-flex min-h-16 min-w-0 items-center justify-center rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5",
    "text-center text-base font-semibold leading-snug whitespace-normal break-words sm:text-lg",
    "cursor-pointer disabled:cursor-not-allowed disabled:opacity-60",
    "focus-visible:outline-[0.1875rem] focus-visible:outline-offset-[0.1875rem] focus-visible:outline-focus",
    VARIANT_CLASSES[variant],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
