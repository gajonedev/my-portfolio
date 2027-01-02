"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/*
 * Arrival of the [data-reveal] blocks. Nothing is hidden before JavaScript
 * runs, and what is already on the screen stays still: only the blocks below
 * it wait for the reader.
 */
export default function Reveals() {
  const pathname = usePathname();
  const first = useRef(pathname);

  useEffect(() => {
    // the page change animation never runs on the first visit
    if (pathname !== first.current) {
      document.documentElement.dataset.navigated = "";
      delete document.documentElement.dataset.introText;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // jumping past a block (anchor, end key) shows it too
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
          (entry.target as HTMLElement).dataset.reveal = "in";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    for (const element of document.querySelectorAll<HTMLElement>('[data-reveal=""], [data-reveal="true"]')) {
      if (element.getBoundingClientRect().top < window.innerHeight) continue;
      element.dataset.reveal = "wait";
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
