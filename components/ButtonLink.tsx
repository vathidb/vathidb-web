import type { ReactNode } from "react";
import { buttonClass } from "./buttonClass";

type Props = {
  href: string;
  primary?: boolean;
  download?: boolean;
  children: ReactNode;
};

export function ButtonLink({ href, primary, download, children }: Props) {
  return (
    <a href={href} download={download} className={buttonClass(primary)}>
      {children}
    </a>
  );
}
