import type { ReactNode } from "react";

/** Title block of a drawing: what was built, for whom, when. */
export default function TitleBlock({
  items,
}: {
  items: (readonly [label: string, value: ReactNode] | false | undefined | "")[];
}) {
  return (
    <dl className="block">
      {items.map(
        (item) =>
          item &&
          item[1] && (
            <div key={item[0]}>
              <dt>{item[0]}</dt>
              <dd>{item[1]}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
