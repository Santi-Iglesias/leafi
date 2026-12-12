"use client";

import { useEffect } from "react";
import { initializePwa } from "@/lib/pwa";

export function PwaRegistrar() {
  useEffect(() => {
    initializePwa();
  }, []);

  return null;
}
