import Link from "next/link";
import type { ReactNode } from "react";
import type { PieceName } from "@/lib/maquette/pieces";
import Piece from "./ui/Piece";
import Rise from "./ui/Rise";

export interface Crumb {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  /** Trail above the title; the last item is the current page. */
  breadcrumbs?: Crumb[];
  /** Piece of the maquette that stands for the page. */
  piece?: PieceName;
  /** Under the description: facts, buttons. */
  children?: ReactNode;
}

// Opening of every inner page: the title, and one piece of the maquette.
export default function PageHeader({
  title,
  description,
  breadcrumbs,
  piece,
  children,
}: PageHeaderProps) {
  return (
    <div className="opening">
      <div className={`wrap opening-grid ${piece ? "has-piece" : ""}`}>
        <div className="opening-text">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav aria-label="Fil d’Ariane" className="crumbs">
              <ol>
                {breadcrumbs.map((crumb, index) => (
                  <li key={crumb.label}>
                    {crumb.href && index < breadcrumbs.length - 1 ? (
                      <Link href={crumb.href}>{crumb.label}</Link>
                    ) : (
                      <span aria-current={index === breadcrumbs.length - 1 ? "page" : undefined}>
                        {crumb.label}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <h1 className={`t-1 ${title.length > 44 ? "is-long" : ""}`}>
            <Rise text={title} />
          </h1>
          {description && <p className="max-w-2xl lead">{description}</p>}
          {children}
        </div>
        {piece && (
          <div aria-hidden="true" className="opening-piece">
            <Piece name={piece} eager />
          </div>
        )}
      </div>
    </div>
  );
}
