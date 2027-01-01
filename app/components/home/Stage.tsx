"use client";

import { useEffect, useRef } from "react";
import { readTheme, subscribeTheme } from "@/lib/theme";
import { hasHardwareWebGL, webglForced } from "@/lib/gpu";
import { WIDE, entrance, shots, type TextPlace } from "@/lib/maquette/shots";
import type { Maquette } from "@/lib/maquette/renderer";

const BACKGROUND = { day: [239, 235, 245], night: [30, 20, 40] } as const;
const ROLL = 2100;
/** Gap kept under a card on a tall screen. */
const EDGE = 20;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const settle = (t: number) => 1 - Math.pow(1 - t, 3);

/*
 * The maquette behind the story. The scroll gives the moment of the story, the
 * camera follows; the loop sleeps as soon as nothing moves. Without a graphics
 * card, with reduced motion or data saving, still images take its place.
 */
export default function Stage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current!;
    const canvas = canvasRef.current!;
    const root = document.documentElement;
    const story = stage.closest<HTMLElement>("[data-story]")!;
    const steps = Array.from(story.querySelectorAll<HTMLElement>("[data-step]"));
    const abort = new AbortController();
    const { signal } = abort;

    // ---- which moment of the story is on the screen
    let anchors: number[] = [];
    let text: TextPlace | undefined;
    const measure = () => {
      const h = window.innerHeight;
      const tall = stage.clientWidth / stage.clientHeight <= WIDE;
      const top = story.getBoundingClientRect().top + window.scrollY;
      const full = stage.clientHeight;
      const first = story.querySelector<HTMLElement>("[data-open]")!;
      const actions = first.querySelector<HTMLElement>("[data-actions]")!;
      const card = Math.max(...steps.map((step) => step.offsetHeight));
      // on a phone the scene opens below the text, above the browser's own bar
      text = {
        end: (actions.offsetTop + actions.offsetHeight) / full,
        open: clamp(actions.offsetTop / full + 0.08, 0.3, 0.7),
        floor: clamp(first.clientHeight / full - 0.02, 0.8, 0.98),
        card: clamp((h - card - EDGE) / full, 0.3, 0.6),
      };
      anchors = [
        top + h * 0.06,
        ...steps.map((step) => {
          const box = step.getBoundingClientRect();
          // beside the scene: in the middle; over it: at the foot of the screen
          const rest = tall ? h - EDGE - box.height : h * 0.52 - box.height / 2;
          return box.top + window.scrollY - rest;
        }),
      ];
    };
    const moment = () => {
      const y = window.scrollY;
      const last = anchors.length - 1;
      if (y <= anchors[0]) return 0;
      for (let i = 0; i < last; i++)
        if (y < anchors[i + 1]) return i + clamp((y - anchors[i]) / (anchors[i + 1] - anchors[i]));
      return last;
    };
    measure();

    let target = moment();
    let current = target;
    const mark = () => {
      const shot = String(Math.round(target));
      if (stage.dataset.shot !== shot) stage.dataset.shot = shot;
    };
    mark();

    // ---- live scene
    let maquette: Maquette | undefined;
    let frame = 0;
    let previous = 0;
    let visible = true;
    let night = readTheme() === "dark" ? 1 : 0;
    let ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let roll: { from: number; begin: number } | undefined;
    const pace: number[] = [];

    const draw = (now = performance.now()) => {
      if (!maquette) return;
      let shift = 0;
      if (roll) {
        const t = roll.begin ? clamp((now - roll.begin) / ROLL) : 0;
        shift = roll.from * (1 - settle(t));
        if (t === 1) roll = undefined;
      }
      maquette.render({ story: current, night, px: pointer.x, py: pointer.y, shift, text });
    };
    const tick = (now: number) => {
      frame = 0;
      const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 1 / 60;
      const follow = 1 - Math.exp(-dt * 6.5);
      current += (target - current) * follow;
      pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 3));
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 3));
      draw(now);

      // a slow graphics card gets fewer pixels rather than fewer frames
      if (previous) pace.push(now - previous);
      if (pace.length === 40) {
        const middle = pace.sort((a, b) => a - b)[20];
        pace.length = 0;
        if (middle > 26 && ratio > 1) {
          ratio = Math.max(1, ratio * 0.75);
          resize();
        }
      }
      const moving =
        Math.abs(target - current) > 0.0004 ||
        Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > 0.002 ||
        Boolean(roll?.begin);
      previous = moving ? now : 0;
      if (moving && visible) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame && visible && maquette) frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      maquette?.resize(stage.clientWidth, stage.clientHeight, ratio);
      draw();
    };

    const onScroll = () => {
      target = moment();
      mark();
      wake();
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
      wake();
    };
    window.addEventListener("scroll", onScroll, { passive: true, signal });
    const sizes = new ResizeObserver(() => {
      measure();
      onScroll();
      resize();
    });
    sizes.observe(stage);
    sizes.observe(story);
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previous = 0;
      wake();
    });
    sight.observe(stage);
    const unsubscribe = subscribeTheme(() => {
      night = readTheme() === "dark" ? 1 : 0;
      draw(); // at once: the circle of the theme switch sweeps over the scene
    });

    const startRoll = () => {
      if (!roll || roll.begin) return;
      roll.begin = performance.now();
      wake();
    };

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const still =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      connection?.saveData ||
      !(hasHardwareWebGL() || webglForced());

    const start = async () => {
      const { createMaquette, project, view } = await import("@/lib/maquette/renderer");
      if (signal.aborted) return;
      const aspect = stage.clientWidth / stage.clientHeight;
      const enter = entrance(aspect > WIDE);
      // where the entrance (lib/intro.ts) must land, in pixels
      const aim = (point: number[]) => {
        const camera = view(0, aspect, 0, 0, still ? undefined : text);
        const at = project(camera, point);
        const edge = project(camera, point.map((x, i) => x + camera.up[i] * 0.46));
        const h = stage.clientHeight;
        root.style.setProperty("--ball-x", String(at.x * stage.clientWidth));
        root.style.setProperty("--ball-y", String(at.y * h));
        root.style.setProperty("--ball-r", String((at.y - edge.y) * h));
      };
      aim(enter.still);
      if (still) {
        stage.dataset.stills = "";
        root.dataset.maquette = "still";
        return;
      }
      maquette = await createMaquette(
        canvas,
        { day: [...BACKGROUND.day], night: [...BACKGROUND.night] },
        signal,
      );
      if (signal.aborted) return maquette.destroy();
      window.addEventListener("pointermove", onPointer, { passive: true, signal });
      if (target === 0 && root.dataset.intro !== "out") {
        roll = { from: enter.place - shots[0].ball, begin: 0 };
        aim(enter.from);
      }
      resize();
      stage.dataset.live = "";
      root.dataset.maquette = "live";
      if (root.dataset.intro) window.addEventListener("intro:out", () => setTimeout(startRoll, 820), { once: true, signal });
      else setTimeout(startRoll, 350);
    };
    start().catch((error) => {
      if (signal.aborted) return;
      // network or graphics trouble: the still images tell the same story
      maquette = undefined;
      stage.dataset.stills = "";
      root.dataset.maquette = "still";
      if (process.env.NODE_ENV !== "production") console.warn("maquette", error);
    });
    canvas.addEventListener(
      "webglcontextlost",
      () => {
        maquette = undefined;
        delete stage.dataset.live;
        stage.dataset.stills = "";
      },
      { signal },
    );

    return () => {
      abort.abort();
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      unsubscribe();
      maquette?.destroy();
      delete root.dataset.maquette;
      for (const name of ["--ball-x", "--ball-y", "--ball-r"]) root.style.removeProperty(name);
    };
  }, []);

  return (
    <div ref={stageRef} aria-hidden="true" className="stage">
      {shots.map((_, index) =>
        (["day", "night"] as const).map((time) => (
          <picture key={`${index}-${time}`} data-still={index} className={`by-${time}`}>
            <source media="(max-aspect-ratio: 95/100)" srcSet={`/maquette/shots/${index}-tall-${time}.webp`} />
            <img
              src={`/maquette/shots/${index}-wide-${time}.webp`}
              alt=""
              loading="lazy"
              decoding="async"
              style={{ "--at": index ? "70.5%" : "58%" } as React.CSSProperties}
            />
          </picture>
        )),
      )}
      <canvas ref={canvasRef} />
      <div className="stage-veil" />
    </div>
  );
}
