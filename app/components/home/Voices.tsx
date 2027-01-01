"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { testimonials } from "@/data";

// What people who worked with me say. One at a time, chosen by the reader:
// nothing scrolls by itself.
export default function Voices() {
  const [active, setActive] = useState(0);
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (active + step + testimonials.length) % testimonials.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div data-reveal className="voices">
      <div role="tablist" aria-label="Choisir un témoignage" aria-orientation="vertical" onKeyDown={onKeyDown} className="voices-names">
        {testimonials.map((voice, index) => (
          <button
            key={voice.name}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            aria-selected={index === active}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
          >
            <span className="t-4">{voice.name}</span>
            <span className="note">{voice.role}</span>
          </button>
        ))}
      </div>
      <div className="voices-quotes">
        {testimonials.map((voice, index) => (
          <figure
            key={voice.name}
            role="tabpanel"
            id={`${id}-panel-${index}`}
            aria-labelledby={`${id}-tab-${index}`}
            data-active={index === active || undefined}
          >
            <blockquote className={voice.quote.length > 220 ? "is-long" : undefined}>
              <p>« {voice.quote.trim()} »</p>
            </blockquote>
          </figure>
        ))}
      </div>
    </div>
  );
}
