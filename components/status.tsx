type State = "running" | "in-build" | "complete";

const WORDS: Record<State, string> = {
  running: "RUNNING",
  "in-build": "IN BUILD",
  complete: "COMPLETE",
};

const TONE: Record<State, string> = {
  running: "text-ok",
  "in-build": "text-accent-3",
  complete: "text-muted",
};

/** "[ RUNNING ]" — the in-build cursor blinks (off under reduced motion). */
export function StatusBadge({ state, label }: { state: State; label?: string }) {
  return (
    <span className={`t-label-sm whitespace-nowrap ${TONE[state]}`}>
      <span aria-hidden>[ </span>
      {state === "running" ? <span aria-hidden>* </span> : null}
      {label ?? WORDS[state]}
      {state === "in-build" ? (
        <span aria-hidden className="animate-blink motion-reduce:animate-none">
          _
        </span>
      ) : null}
      <span aria-hidden> ]</span>
    </span>
  );
}
