const developer = [
  { label: "poojagosika.com", href: "https://poojagosika.com" },
  { label: "@0xPoojaDev", href: "https://x.com/0xPoojaDev" },
  { label: "pooja0xdev@gmail.com", href: "mailto:pooja0xdev@gmail.com" },
];

type Props = { className?: string; linkColour: string };

/** Who built the site and the database, with links to reach them. */
export function Credits({ className = "", linkColour }: Props) {
  const link = `${linkColour} underline-offset-4 hover:underline`;
  const last = developer[developer.length - 1];
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <p>
        Developed by Pooja Gosika (
        {developer.slice(0, -1).map(({ label, href }) => (
          <span key={label}>
            <a href={href} className={link} rel="noopener noreferrer">
              {label}
            </a>
            ,{" "}
          </span>
        ))}
        <span className="inline-flex items-center whitespace-nowrap">
          <span>
            <a href={last.href} className={link} rel="noopener noreferrer">
              {last.label}
            </a>
            )
          </span>
          <a
            href="https://github.com/poojagosika"
            aria-label="GitHub"
            className={`flex ${linkColour}`}
            style={{ marginLeft: "0.5em" }}
            rel="noopener noreferrer"
          >
            <GitHubMark />
          </a>
        </span>
      </p>
      <p>
        Designed by Pooja Ramesh (
        <a href="mailto:poojaramesh742@gmail.com" className={link}>
          poojaramesh742@gmail.com
        </a>
        ) and Deliver Website (
        <a href="https://deliverwebsite.com" className={link} rel="noopener noreferrer">
          deliverwebsite.com
        </a>
        )
      </p>
    </div>
  );
}

/** The GitHub mark, drawn inline so no icon package is needed. */
function GitHubMark() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="currentColor"
      className="inline"
      aria-hidden
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}
