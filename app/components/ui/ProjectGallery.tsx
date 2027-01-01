"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import type { ProjectImage } from "@/data/projects";

// Screenshots of a project: one in large, the others below, and a full-screen
// viewer built on the native <dialog> (focus trap and Escape for free).
export default function ProjectGallery({
  images,
  name,
}: {
  images: ProjectImage[];
  name: string;
}) {
  const shots = images.filter(
    (image): image is ProjectImage & { src: string } => Boolean(image.src),
  );
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const count = shots.length;

  // Keep the active thumbnail visible without scrolling the page itself.
  useEffect(() => {
    const strip = thumbs.current;
    const thumb = strip?.children[active] as HTMLElement | undefined;
    if (!strip || !thumb) return;
    strip.scrollTo({
      left: thumb.offsetLeft - strip.clientWidth / 2 + thumb.clientWidth / 2,
      behavior: "smooth",
    });
  }, [active]);

  if (!count) return null;

  const go = (index: number) => setActive((index + count) % count);
  const current = shots[active];
  const label = current.caption || current.alt;

  const onKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") go(active - 1);
    if (event.key === "ArrowRight") go(active + 1);
  };
  const swipe = {
    onTouchStart: (event: TouchEvent) => {
      touchX.current = event.touches[0].clientX;
    },
    onTouchEnd: (event: TouchEvent) => {
      if (touchX.current === null) return;
      const delta = event.changedTouches[0].clientX - touchX.current;
      if (Math.abs(delta) > 40) go(active + (delta < 0 ? 1 : -1));
      touchX.current = null;
    },
  };
  const open = () => {
    dialog.current?.showModal();
    document.body.style.overflow = "hidden";
  };
  const arrows = count > 1 && (
    <div className="flex items-center gap-1">
      <button type="button" onClick={() => go(active - 1)} aria-label="Capture précédente" className="round-button">
        <ArrowLeft className="w-5 h-5" strokeWidth={1.7} />
      </button>
      <span className="min-w-14 tabular-nums text-center">
        {active + 1} / {count}
      </span>
      <button type="button" onClick={() => go(active + 1)} aria-label="Capture suivante" className="round-button">
        <ArrowRight className="w-5 h-5" strokeWidth={1.7} />
      </button>
    </div>
  );

  return (
    <section aria-label={`Captures de ${name}`} onKeyDown={onKey} className="gallery">
      <button type="button" onClick={open} aria-label={`Agrandir : ${label}`} className="gallery-main" {...swipe}>
        <Image
          key={current.src}
          src={current.src}
          alt={current.alt}
          width={1920}
          height={1080}
          priority={active === 0}
          sizes="(min-width: 90rem) 80rem, 92vw"
          className="gallery-shot"
        />
        <span aria-hidden="true" className="gallery-zoom">
          <Maximize2 className="w-5 h-5" strokeWidth={1.7} />
        </span>
      </button>

      <div className="flex flex-wrap justify-between items-center gap-x-8 gap-y-2">
        <p aria-live="polite" className="text-soft">
          {label}
        </p>
        {arrows}
      </div>

      {count > 1 && (
        <div ref={thumbs} role="group" aria-label="Choisir une capture" className="gallery-strip">
          {shots.map((shot, index) => (
            <button
              key={shot.src}
              type="button"
              onClick={() => go(index)}
              aria-label={`Capture ${index + 1} : ${shot.alt}`}
              aria-current={index === active ? "true" : undefined}
            >
              <Image src={shot.src} alt="" width={320} height={180} sizes="176px" />
            </button>
          ))}
        </div>
      )}

      <dialog
        ref={dialog}
        aria-label={`Captures de ${name}, plein écran`}
        onClose={() => {
          document.body.style.overflow = "";
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="viewer deep"
      >
        <div className="viewer-inner">
          <div className="flex justify-between items-center gap-4">
            <p className="min-w-0 truncate">{label}</p>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Fermer" className="round-button">
              <X className="w-6 h-6" strokeWidth={1.7} />
            </button>
          </div>
          <div className="relative flex-1 min-h-0" {...swipe}>
            <Image
              key={current.src}
              src={current.src}
              alt={current.alt}
              fill
              sizes="100vw"
              className="object-contain gallery-shot"
            />
          </div>
          <div className="flex justify-center">{arrows}</div>
        </div>
      </dialog>
    </section>
  );
}
