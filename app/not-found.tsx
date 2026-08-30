import type { Metadata } from "next";
import { Cta } from "@/components/cta";

export const metadata: Metadata = {
  title: "Page not found",
};

/* On-voice, useful, one link home. No jokes at the visitor's expense (§5). */
export default function NotFound() {
  return (
    <section className="page flex min-h-[62vh] flex-col items-start justify-center gap-[clamp(20px,3vh,28px)] py-[clamp(64px,12vh,140px)]">
      <p className="flex items-baseline gap-3">
        <span
          aria-hidden
          data-only="instrument pixel"
          className="h-px w-11 flex-none -translate-y-[3px] bg-accent-2"
        />
        <span className="t-label text-muted">
          <span data-only="cyber" className="text-accent">
            ▓{" "}
          </span>
          ERROR 404 — PAGE NOT FOUND
        </span>
      </p>
      <h1 className="t-h1 max-w-[26ch] text-balance text-fg">
        This page doesn’t exist. The link may be old, or the page isn’t built
        yet.
      </h1>
      <Cta href="/">Back to the homepage</Cta>
    </section>
  );
}
