"use client";

import { useState } from "react";
import Link from "next/link";
import { servicePiece } from "@/lib/maquette/pieces";
import Piece from "../ui/Piece";

export interface ShelfItem {
  slug: string;
  title: string;
  text: string;
  price?: string;
}

// The services as a list; the piece of the one under the pointer stands on
// the left. On small screens each service keeps its own piece beside it.
export default function ServiceShelf({ items }: { items: ShelfItem[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="shelf">
      <div aria-hidden="true" className="shelf-stand">
        {items.map((item, index) => (
          <div key={item.slug} data-active={index === active || undefined} className="shelf-piece">
            <Piece name={servicePiece(item.slug)} />
          </div>
        ))}
      </div>
      <ul className="shelf-list">
        {items.map((item, index) => (
          <li
            key={item.slug}
            data-active={index === active || undefined}
            onPointerEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
          >
            <Link href={`/services/${item.slug}`} className="shelf-link">
              <span aria-hidden="true" className="shelf-thumb">
                <Piece name={servicePiece(item.slug)} />
              </span>
              <span className="shelf-title t-3">{item.title}</span>
              <span className="shelf-text note">{item.text}</span>
              {item.price && (
                <span className="shelf-price">
                  <span className="text-soft">à partir de</span> {item.price}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
