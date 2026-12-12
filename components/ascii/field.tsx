"use client";

import { useEffect, useRef } from "react";
import { runField } from "@/components/ascii/field-engine";

/** The live ASCII background of its positioned parent. Decorative. */
export function AsciiField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const host = cv?.parentElement;
    if (!cv || !host) return;
    return runField(cv, host);
  }, []);
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
    />
  );
}
