import Link from "next/link";
import { ArrowRight } from "lucide-react";

export interface Row {
  title: string;
  description: string;
  href?: string;
  /** Short information at the end of the line. */
  aside?: string;
}

/** Lines of a table: a title on the left, its text on the right. */
export default function Rows({ items, level: Title = "h3" }: { items: readonly Row[]; level?: "h2" | "h3" }) {
  return (
    <ul className="rows">
      {items.map((item) => (
        <li key={item.title} data-reveal>
          <Title className="t-4">
            {item.href ? (
              <Link href={item.href} className="rows-link">
                {item.title}
              </Link>
            ) : (
              item.title
            )}
          </Title>
          <p className="text-soft">{item.description}</p>
          {item.href && (
            <span className="rows-end">
              {item.aside}
              <ArrowRight aria-hidden="true" strokeWidth={1.6} />
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
