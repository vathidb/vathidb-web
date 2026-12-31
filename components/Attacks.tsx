import { AttackStage } from "./AttackStage";
import { SectionHead } from "./SectionHead";

export function Attacks() {
  return (
    <section aria-labelledby="security" data-pose="attacks" className="page-width">
      <SectionHead
        id="security"
        title="Tested against 7 attacks"
        text="The repository includes a program that runs these attacks on a database."
      />
      <AttackStage />
    </section>
  );
}
