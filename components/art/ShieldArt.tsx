import { LuLock } from "react-icons/lu";

const attacks = Array.from({ length: 7 }, (_, index) => (index * 360) / 7);

// A closed lock with one arrow per attack, each stopped before it.
export function ShieldArt({ label, className }: { label: string; className?: string }) {
  return (
    <svg
      viewBox="-80 -80 160 160"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={label}
      className={className}
    >
      <circle r="40" className="fill-night stroke-none" />
      <LuLock x={-14} y={-14} size={28} />
      {attacks.map((turn) => (
        <path key={turn} d="M0-74v22m-6-6 6 6 6-6" transform={`rotate(${turn})`} />
      ))}
    </svg>
  );
}
