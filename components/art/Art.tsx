import type { ReactNode } from "react";

type Props = { children: ReactNode; fade?: boolean; wide?: boolean; className?: string };

// A thin-line drawing whose edges fade into the dark. Phones show the middle of a wide one.
export function Art({ children, fade = true, wide, className = "" }: Props) {
  return (
    <svg
      viewBox={wide ? "0 0 760 280" : "0 0 400 300"}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden
      className={`w-full text-paper/25 ${wide ? "aspect-4/3 md:aspect-auto" : ""} ${fade ? "mask-radial-from-45% mask-radial-to-100% mask-radial-farthest-side" : ""} ${className}`}
    >
      {children}
    </svg>
  );
}

export const glowing = "stroke-sky drop-shadow-[0_0_9px_var(--color-sky)]";
