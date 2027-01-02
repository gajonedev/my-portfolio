import { Fragment } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { story } from "@/data";
import Button from "../ui/Button";
import WhatsAppButton from "../ui/WhatsAppButton";
import Stage from "./Stage";

// The title, line by line on a wide screen. Each piece rises on its own after
// the entrance (lib/intro.ts); a piece never breaks.
const TITLE = [
  ["Je", "conçois", "et", "je", "développe"],
  ["vos\u00a0logiciels,"],
  ["de\u00a0bout", "en\u00a0bout."],
];
const before = (line: number) => TITLE.slice(0, line).flat().length;

// Opening of the home page: a solution told from end to end, over the maquette.
export default function Story() {
  return (
    <section data-story className="story">
      <Stage />

      <div data-open className="wrap story-open">
        <h1 className="t-hero">
          {TITLE.map((line, row) => (
            <Fragment key={row}>
              {row > 0 && " "}
              <span>
                {line.map((piece, index) => (
                  <Fragment key={piece}>
                    {index > 0 && " "}
                    <span className="rise" style={{ "--i": before(row) + index } as React.CSSProperties}>
                      <span>{piece}</span>
                    </span>
                  </Fragment>
                ))}
              </span>
            </Fragment>
          ))}
        </h1>
        <p className="max-w-[35rem] lead">
          Je suis Néhémie Gandonou, développeur de logiciels à Cotonou, pour le web et le&nbsp;mobile.
        </p>
        <div data-actions className="flex flex-wrap gap-3">
          <WhatsAppButton label="Parler de mon projet" />
          <Button href="/projects" look="quiet" className="max-sm:hidden">
            Voir mes projets
          </Button>
        </div>
      </div>

      <ol className="wrap story-steps">
        {story.map((step) => (
          <li key={step.title} className="story-step">
            <div data-step className="story-card">
              <h2 className="t-2">{step.title}</h2>
              <p className="lead">{step.text}</p>
              <Link href={`/projects/${step.proof.slug}`} className="proof">
                <span className="t-4">{step.proof.name}</span>
                <span className="note">{step.proof.text}</span>
                <ArrowRight aria-hidden="true" strokeWidth={1.6} />
              </Link>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
