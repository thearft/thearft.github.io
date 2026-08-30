import { Lex } from "@/components/skin";

type State = "running" | "in-build" | "complete";

/** Each skin names the same three states in its own dialect. */
const WORDS: Record<State, { instrument: string; cyber: string; pixel: string }> = {
  running: { instrument: "RUNNING", cyber: "LIVE", pixel: "LIVE" },
  "in-build": { instrument: "IN BUILD", cyber: "BUILD", pixel: "IN FORGE" },
  complete: { instrument: "COMPLETE", cyber: "COMPLETE", pixel: "CLEARED" },
};

const TONE: Record<State, { text: string; dot: string }> = {
  running: { text: "text-ok", dot: "bg-ok" },
  "in-build": { text: "text-accent-3", dot: "bg-accent-3" },
  complete: { text: "text-muted", dot: "bg-muted" },
};

export function StatusBadge({ state, label }: { state: State; label?: string }) {
  const tone = TONE[state];
  return (
    <span className="flex items-center gap-2">
      <span
        aria-hidden
        className={`size-1.5 flex-none ${tone.dot} ${
          state === "running" ? "rounded-full" : ""
        } ${state === "in-build" ? "animate-blink motion-reduce:animate-none" : ""}`}
      />
      <span className={`t-label-sm ${tone.text}`}>
        {label ?? <Lex {...WORDS[state]} />}
      </span>
    </span>
  );
}
