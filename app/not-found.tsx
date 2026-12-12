import type { Metadata } from "next";
import { DotMatrix } from "@/components/ascii/dot-matrix";
import { Cta } from "@/components/cta";

export const metadata: Metadata = {
  title: "Page not found",
};

/* On-voice, useful, one link home. No jokes at the visitor's expense (§5). */
export default function NotFound() {
  return (
    <section className="page a-texture flex min-h-[62vh] flex-col items-start justify-center gap-[clamp(20px,3vh,28px)] py-[clamp(64px,12vh,140px)]">
      <p className="flex items-baseline gap-3">
        <span className="t-label text-muted">
          <span aria-hidden className="text-accent-2">+-- </span>
          ERROR 404 — PAGE NOT FOUND
        </span>
      </p>
      <div className="w-full max-w-[1100px]">
        <DotMatrix
          blocks={[
            {
              text: "This page doesn’t exist. The link may be old, or the page isn’t built yet.",
              tone: "fg",
            },
          ]}
        />
      </div>
      <Cta href="/">Back to the homepage</Cta>
    </section>
  );
}
