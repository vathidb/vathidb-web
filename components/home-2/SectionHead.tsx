type Props = { id: string; title: string; text?: string };

export function SectionHead({ id, title, text }: Props) {
  return (
    <div className="shaded w-fit max-w-[60rem] text-balance md:mx-auto md:text-center">
      <h2 id={id} className="scroll-mt-16 text-title">
        {title}
      </h2>
      {text && <p className="mt-2.5 text-lead opacity-80">{text}</p>}
    </div>
  );
}
