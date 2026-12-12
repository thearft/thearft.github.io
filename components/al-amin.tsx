import type { ReactNode } from "react";

export const AL_AMIN_URL = "https://invoker.tailab7dfb.ts.net:10000/";
export const DUEMIND_URL = "https://invoker.tailab7dfb.ts.net/";

/** Every mention of the company links to its site (new tab). */
export function AlAmin({ children = "Al-Amin Trading Organization" }: { children?: ReactNode }) {
  return (
    <a
      href={AL_AMIN_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="underline decoration-accent-2/60 decoration-dotted underline-offset-4 hover:decoration-accent-2"
    >
      {children}
    </a>
  );
}
