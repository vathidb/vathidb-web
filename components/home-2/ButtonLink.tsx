import { SiGithub } from "react-icons/si";
import { button } from "./button";

type Props = {
  href: string;
  label: string;
  look?: Parameters<typeof button>[0];
  download?: boolean;
  className?: string;
};

export function ButtonLink({ href, label, look = "solid", download, className = "" }: Props) {
  return (
    <a href={href} download={download} className={`${button(look)} ${className}`}>
      {label.includes("GitHub") && <SiGithub aria-hidden className="size-[1.1em]" />}
      {label}
    </a>
  );
}
