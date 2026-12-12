"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { runField } from "@/components/ascii/field-engine";

/** The live ASCII layer over every page. Decorative; never takes the pointer. */
export function AsciiField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    return runField(cv);
  }, [pathname]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
    />
  );
}
