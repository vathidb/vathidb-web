// A four-pointed star marks each line.
export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-2.5 text-small">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <svg viewBox="0 0 20 20" aria-hidden className="size-5 shrink-0 fill-ice">
            <path d="M10 0c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10z" />
          </svg>
          <span className="opacity-90">{item}</span>
        </li>
      ))}
    </ul>
  );
}
