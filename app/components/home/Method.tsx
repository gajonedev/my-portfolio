import { processSteps } from "@/data";
import { MoreLink } from "../ui/Button";
import Portrait from "../ui/Portrait";
import Steps from "../ui/Steps";

export default function Method() {
  return (
    <section className="leaf leaf-sheet">
      <div className="items-start gap-x-24 gap-y-16 grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] wrap">
        <div data-reveal className="max-lg:max-w-88 lg:top-28 lg:sticky">
          <Portrait sizes="(min-width: 64rem) 26rem, 88vw" />
        </div>
        <div className="gap-12 md:gap-16 grid">
          <div data-reveal className="justify-items-start gap-5 grid">
            <h2 className="t-2">Une seule personne, du premier échange à la mise en service</h2>
            <p className="max-w-2xl lead">
              Vous échangez avec moi du début à la fin. La personne qui conçoit votre
              logiciel est aussi celle qui le développe.
            </p>
            <MoreLink href="/about">Mon parcours</MoreLink>
          </div>
          <div data-reveal>
            <Steps items={processSteps} />
          </div>
        </div>
      </div>
    </section>
  );
}
