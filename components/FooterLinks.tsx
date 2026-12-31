import type { ReactNode } from "react";

type Props = {
  items: { label: string; href: string }[];
  className: string;
  // One more entry that isn't a link, such as a button.
  extra?: ReactNode;
};

export function FooterLinks({ items, className, extra }: Props) {
  return (
    <ul className={`flex ${className}`}>
      {items.map(({ label, href }) => (
        <li key={label}>
          <a href={href} className="inline-flex min-h-11 items-center draw-line">
            {label}
          </a>
        </li>
      ))}
      {extra && <li>{extra}</li>}
    </ul>
  );
}
