type Props = { onEnd: () => void; held?: boolean };

// A thin line that fills while an attack is shown. Held, it stays full.
export function TurnLine({ onEnd, held }: Props) {
  return (
    <div
      onAnimationEnd={onEnd}
      className={`h-full origin-left bg-paper group-hover:[animation-play-state:paused]! group-has-focus-visible:[animation-play-state:paused]! ${held ? "" : "motion-safe:animate-[fill_6s_linear]"}`}
    />
  );
}
