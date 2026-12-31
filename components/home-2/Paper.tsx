import type { ReactNode } from "react";

type Props = { title: string; text: string; className: string; children: ReactNode };

// A dark page with a record on it. It lies at an angle and straightens under the mouse.
export function Paper({ title, text, className, children }: Props) {
  return (
    <li
      className={`flex snap-start flex-col rounded-lg bg-night p-6 ring-1 ring-paper/15 ring-inset md:shadow-[0_0_3rem_var(--color-night)] transition-transform duration-500 ease-out hover:z-10 motion-reduce:transition-none md:min-h-[30rem] md:p-9 md:hover:-translate-y-4 md:hover:rotate-0 ${className}`}
    >
      <h3 className="text-title text-balance">{title}</h3>
      <p className="mt-3 max-w-[34ch] text-lead text-pretty opacity-75">{text}</p>
      <div className="mt-auto pt-10 text-small">{children}</div>
    </li>
  );
}
