import type { ReactNode } from "react";
import TableOfContents from "./TableOfContents";
import TitleBlock from "./TitleBlock";

export interface LegalSection {
  id: string;
  title: string;
  content: ReactNode;
}

// Legal pages: a summary that follows the reading, and text set to be read.
export default function LegalDocument({ sections }: { sections: LegalSection[] }) {
  return (
    <section className="leaf leaf-sheet">
      <div className="items-start gap-12 lg:gap-24 grid lg:grid-cols-[17rem_minmax(0,44rem)] wrap">
        <aside className="lg:top-28 lg:sticky">
          <TableOfContents
            label="Sommaire de la page"
            headings={sections.map(({ id, title }) => ({ id, text: title }))}
          />
        </aside>
        <div className="gap-14 grid">
          {sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id} className="gap-4 grid">
              <h2 id={section.id} className="t-3">
                {section.title}
              </h2>
              <div className="prose">{section.content}</div>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Label and value lines (publisher, host). */
export function LegalFacts({ items }: { items: [string, ReactNode][] }) {
  return <TitleBlock items={items} />;
}
