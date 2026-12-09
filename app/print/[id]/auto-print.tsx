"use client";

import { useEffect } from "react";

/** Opens the browser print dialog once the page has rendered. */
export function AutoPrint() {
  useEffect(() => {
    const timer = setTimeout(() => window.print(), 300);
    return () => clearTimeout(timer);
  }, []);
  return null;
}
