"use client";

import { useState } from "react";

export interface SymbolImageProps {
  src: string;
  className?: string;
}

export function SymbolImage({ src, className = "" }: SymbolImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return null;
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
