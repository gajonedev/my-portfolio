"use client";

import { useEffect, useState } from "react";

/*
 * Summary of an article. The ball stands next to the section being read.
 * Plain anchor links, so it works the same without JavaScript.
 */
export default function TableOfContents({
  headings,
  label = "Sommaire de l’article",
}: {
  headings: { id: string; text: string }[];
  /** Accessible name of the navigation. */
  label?: string;
}) {
  const [active, setActive] = useState(headings[0]?.id);

  useEffect(() => {
    const targets = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!targets.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 2) return null;

  return (
    <nav aria-label={label} className="toc">
      <p className="mb-3 t-4">Sommaire</p>
      <ol>
        {headings.map((heading) => (
          <li key={heading.id}>
            <a href={`#${heading.id}`} aria-current={active === heading.id ? "location" : undefined}>
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
