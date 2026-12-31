import { SectionHead } from "./SectionHead";

const standards = ["AES-256", "Ed25519", "ML-DSA", "SLH-DSA", "Argon2id"];

export function Standards() {
  return (
    <section aria-labelledby="standards" data-pose="standards" className="page-width md:py-30">
      <SectionHead
        id="standards"
        title="Published standards"
        text="Built only from standardized algorithms, and not certified. Your data is only as safe as your password."
      />
      <ul className="mx-auto mt-10 flex max-w-[72rem] flex-wrap justify-center gap-x-12 gap-y-5 text-heading font-medium md:mt-20 md:justify-between">
        {standards.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </section>
  );
}
