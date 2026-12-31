type Props = { items: { label: string; href: string }[]; className: string };

export function FooterLinks({ items, className }: Props) {
  return (
    <ul className={`flex ${className}`}>
      {items.map(({ label, href }) => (
        <li key={label}>
          <a href={href} className="inline-flex min-h-11 items-center draw-line">
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
