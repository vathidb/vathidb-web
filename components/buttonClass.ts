const base =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-panel border px-4.5 " +
  "text-ui leading-none font-medium whitespace-nowrap no-underline transition-colors duration-120 ease-out";

const outline =
  "border-line-strong text-ink hover:bg-raised " +
  "disabled:cursor-default disabled:border-line disabled:bg-transparent disabled:text-muted";

const filled = "border-ink bg-ink text-bg hover:bg-muted";

export const buttonClass = (primary = false) => `${base} ${primary ? filled : outline}`;
