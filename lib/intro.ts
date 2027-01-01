// Entrance of the home page, once per visit: the dot of the logo draws the G
// from end to end, then becomes the ball of the maquette. Both scripts are
// inline so it starts with the first paint, before React.

const SEEN = "gajone-intro";

/** In <head>: decides whether the entrance plays. */
export const introGate = `(function(){try{var d=document,n=performance.getEntriesByType("navigation")[0];if(location.pathname!=="/"||location.hash||sessionStorage.getItem("${SEEN}")||d.visibilityState!=="visible"||matchMedia("(prefers-reduced-motion: reduce)").matches||(navigator.connection||{}).saveData||n&&n.type==="back_forward")return;sessionStorage.setItem("${SEEN}","1");d.documentElement.dataset.intro="run"}catch(e){}})()`;

/** Right after the markup of the entrance (components/home/Intro.tsx). */
export const introScript = `(${function intro() {
  const root = document.documentElement;
  const box = document.getElementById("intro");
  if (root.dataset.intro !== "run" || !box) return;
  const svg = box.querySelector("svg")!;
  const trace = box.querySelector<SVGPathElement>("[data-trace]")!;
  const ball = box.querySelector<HTMLElement>("[data-ball]")!;
  const DRAW = 1100, HOP = 340, HOLD = 2000, LATE = 3400;
  const DOT = [194.2, 76.3];
  const length = trace.getTotalLength();
  let begun = 0, leaving = false, at = [0, 0, 0];

  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const put = (x: number, y: number, lift: number) => {
    const r = svg.getBoundingClientRect(), k = r.width / 711;
    at = [r.left + (x - 20) * k, r.top + (y - 20 - lift) * k, 20 * k];
    ball.style.transform = `translate(${at[0]}px,${at[1]}px) scale(${at[2] / 20})`;
  };
  const end = () => {
    delete root.dataset.intro;
    stop.forEach(([type, f]) => window.removeEventListener(type, f));
  };
  const leave = (quick: boolean) => {
    if (leaving) return;
    leaving = true;
    const read = (name: string, other: number) => parseFloat(root.style.getPropertyValue(name)) || other;
    const w = window.innerWidth, h = window.innerHeight;
    const x = read("--ball-x", w * 0.5), y = read("--ball-y", h * 0.72), r = read("--ball-r", 12);
    const reach = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    const timing = { duration: quick ? 480 : 950, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" as const };
    root.dataset.intro = "out";
    window.dispatchEvent(new Event("intro:out"));
    ball.animate([{ transform: ball.style.transform }, { transform: `translate(${x}px,${y}px) scale(${r / 20})` }], timing);
    box.animate([{ clipPath: `circle(${reach}px at ${x}px ${y}px)` }, { clipPath: `circle(${r * 0.98}px at ${x}px ${y}px)` }], timing).onfinish = end;
  };
  const skip = () => leave(true);
  const stop = (["pointerdown", "wheel", "touchmove", "keydown"] as const).map((type) => {
    window.addEventListener(type, skip, { passive: true });
    return [type, skip] as const;
  });

  const tick = (now: number) => {
    if (leaving) return;
    begun = begun || now;
    const t = now - begun, p = ease(Math.min(1, t / DRAW));
    trace.style.strokeDashoffset = String(1 - p);
    if (t < DRAW) {
      const q = trace.getPointAtLength(length * p);
      put(q.x, q.y, 0);
    } else {
      const k = Math.min(1, (t - DRAW) / HOP), q = trace.getPointAtLength(length);
      put(q.x + (DOT[0] - q.x) * k, q.y + (DOT[1] - q.y) * k * k, Math.sin(k * Math.PI) * 26);
      if (k === 1) box.dataset.word = "";
    }
    if (t > HOLD && (root.dataset.maquette || t > LATE)) return leave(false);
    requestAnimationFrame(tick);
  };
  const logo = new Image();
  logo.onload = () => requestAnimationFrame(tick);
  logo.onerror = skip;
  logo.src = "/brand/gajone-logo-fond-sombre.svg";
  put(146, 144, 0);
  // never in the way: a slow connection goes straight to the page
  setTimeout(() => begun || skip(), 1800);
  setTimeout(() => root.dataset.intro && end(), 7000);
}.toString()})()`;
