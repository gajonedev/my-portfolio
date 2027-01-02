// Entrance of the site, at every load or reload of any page: the dot of the logo
// draws the G from end to end, the name rises, then the dot joins the page and
// the title follows. On the home page it becomes the ball of the maquette,
// elsewhere the dot of the logo in the header. Both scripts are inline so it
// starts with the first paint, before React.
//
// On <html>: data-intro is the veil ("run", then "out"), data-intro-text the
// title ("wait", then "in", "late" or "quick"). See app/styles/intro.css.

/** In <head>: decides whether the entrance plays. Never when coming from
 * another page of the site, or back to this one. */
export const introGate = `(function(){try{var d=document,n=performance.getEntriesByType("navigation")[0],t=n?n.type:"";if(t==="back_forward"||t!=="reload"&&d.referrer.indexOf(location.origin+"/")===0||matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.documentElement.dataset.intro="run"}catch(e){}})()`;

/** Right after the markup of the entrance (components/Intro.tsx). */
export const introScript = `(${function intro() {
  const root = document.documentElement;
  const box = document.getElementById("intro");
  if (root.dataset.intro !== "run" || !box) return;
  const svg = box.querySelector("svg")!;
  const trace = box.querySelector<SVGPathElement>("[data-trace]")!;
  const ball = box.querySelector<HTMLElement>("[data-ball]")!;
  const DRAW = 1100, HOP = 340, HOLD = 2200, LATE = 3400, GRACE = 400, TEXT = 2800;
  const DOT = [194.2, 76.3];
  const length = trace.getTotalLength();
  let shown = Infinity, begun = 0, leaving = false, at = [0, 0, 0];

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
  // where the dot goes, and its size there
  const landing = () => {
    const h = window.innerHeight;
    const read = (name: string, other: number) => parseFloat(root.style.getPropertyValue(name)) || other;
    if (document.querySelector("[data-story]") && window.scrollY <= h * 0.06)
      return [read("--ball-x", window.innerWidth * 0.5), read("--ball-y", h * 0.72), read("--ball-r", 12)];
    const logo = Array.from(document.querySelectorAll(".header .logo img")).find((image) => image.getClientRects().length);
    const r = logo?.getBoundingClientRect();
    if (!r || r.top < 0) return [at[0], at[1], 0];
    const k = r.width / 711;
    return [r.left + (DOT[0] - 20) * k, r.top + (DOT[1] - 20) * k, 20 * k];
  };
  const leave = (quick: boolean) => {
    if (leaving) return;
    leaving = true;
    const w = window.innerWidth, h = window.innerHeight;
    const [x, y, r] = landing();
    // a veil that closes on the header uncovers the title last
    const late = y < h * 0.25;
    const reach = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    const timing = { duration: quick ? 480 : 950, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" as const };
    root.dataset.intro = "out";
    if (root.dataset.introText) root.dataset.introText = quick ? "quick" : late ? "late" : "in";
    setTimeout(() => delete root.dataset.introText, TEXT);
    window.dispatchEvent(new Event("intro:out"));
    ball.animate([{ transform: ball.style.transform }, { transform: `translate(${x}px,${y}px) scale(${r / 20})` }], timing);
    box.animate([{ clipPath: `circle(${reach}px at ${x}px ${y}px)` }, { clipPath: `circle(${r * 0.98}px at ${x}px ${y}px)` }], timing).onfinish = end;
  };
  const skip = (event: Event) => {
    // what is left of the gesture that reloaded the page is not a wish to skip
    if (performance.now() - shown < GRACE) return;
    if (event instanceof KeyboardEvent && (event.repeat || event.ctrlKey || event.metaKey || /^(Control|Meta|Alt|Shift|F\d+)$/.test(event.key))) return;
    leave(true);
  };
  const stop = (["pointerdown", "wheel", "touchmove", "keydown"] as const).map((type) => {
    window.addEventListener(type, skip, { passive: true });
    return [type, skip] as const;
  });

  const tick = (now: number) => {
    if (leaving) return;
    begun = begun || now;
    const t = now - begun;
    // the page has been painted once under the entrance: its text can now wait
    if (t > 250 && !root.dataset.introText) root.dataset.introText = "wait";
    const p = ease(Math.min(1, t / DRAW));
    trace.style.strokeDashoffset = String(1 - p);
    if (t < DRAW) {
      const q = trace.getPointAtLength(length * p);
      put(q.x, q.y, 0);
    } else {
      const k = Math.min(1, (t - DRAW) / HOP), q = trace.getPointAtLength(length);
      put(q.x + (DOT[0] - q.x) * k, q.y + (DOT[1] - q.y) * k * k, Math.sin(k * Math.PI) * 26);
      if (k === 1) box.dataset.word = "";
    }
    // the home page lends its ball as soon as the maquette is there
    if (t > HOLD && (root.dataset.maquette || t > LATE || !document.querySelector("[data-story]"))) return leave(false);
    requestAnimationFrame(tick);
  };
  put(146, 144, 0);
  // a tab opened in the background waits to be looked at
  const start = () => {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", start);
    shown = performance.now();
    requestAnimationFrame(tick);
    // never in the way, whatever happens
    setTimeout(() => {
      if (!root.dataset.intro) return;
      delete root.dataset.introText;
      end();
    }, 7000);
  };
  document.addEventListener("visibilitychange", start);
  start();
}.toString()})()`;
