// Night (default) and day themes. The choice lives on <html data-theme> and
// in localStorage; the colors themselves are the tokens of app/globals.css.

export type Theme = "dark" | "light";

const STORAGE_KEY = "ng-theme";

// Mobile browser bar: same color as --background, so the page runs edge to
// edge without a visible seam.
const BAR_COLORS: Record<Theme, string> = { dark: "#050507", light: "#fbf9fa" };

// Inline, first script of <head>: sets the theme before anything is painted.
// It also creates the theme-color tag, which React would otherwise restore to
// its server value.
export const themeScript = `(function(){var t="dark";try{if(localStorage.getItem("${STORAGE_KEY}")==="light")t="light"}catch(e){}document.documentElement.dataset.theme=t;var m=document.createElement("meta");m.name="theme-color";m.content=${JSON.stringify(BAR_COLORS)}[t];document.head.appendChild(m)})()`;

const listeners = new Set<() => void>();

export const readTheme = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", BAR_COLORS[theme]);
  listeners.forEach((listener) => listener());
}

// The theme also follows a change made in another tab.
const onStorage = (event: StorageEvent) => {
  if (event.key !== STORAGE_KEY) return;
  applyTheme(event.newValue === "light" ? "light" : "dark");
};

/** Calls `listener` after every theme change; returns the unsubscriber. */
export function subscribeTheme(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

let running: ViewTransition | undefined;
// A view transition applies the theme one frame later: quick clicks toggle
// from the theme already asked for, not from the one still on screen.
let pending: Theme | undefined;

/**
 * Switches to the other theme, which opens in a circle from `origin` like the
 * mobile menu. Without view transitions, or with reduced motion, it changes at
 * once.
 */
export function toggleTheme(origin: { x: number; y: number }) {
  const theme: Theme = (pending ?? readTheme()) === "light" ? "dark" : "light";
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* Storage is optional: the theme then lasts until the next reload. */
  }

  const root = document.documentElement;
  root.dataset.themeSwitching = "";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("startViewTransition" in document)) {
    applyTheme(theme);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => delete root.dataset.themeSwitching),
    );
    return;
  }

  pending = theme;
  const transition = document.startViewTransition(() => applyTheme(theme));
  running = transition;
  transition.ready
    .then(() => {
      const radius = Math.hypot(
        Math.max(origin.x, window.innerWidth - origin.x),
        Math.max(origin.y, window.innerHeight - origin.y),
      );
      const at = `at ${origin.x}px ${origin.y}px`;
      root.animate(
        { clipPath: [`circle(0px ${at})`, `circle(${radius}px ${at})`] },
        {
          duration: 700,
          easing: "cubic-bezier(0.76, 0, 0.24, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      /* Skipped by a second click or a hidden tab: the theme is applied. */
    });
  void transition.finished.finally(() => {
    if (running !== transition) return;
    running = undefined;
    pending = undefined;
    delete root.dataset.themeSwitching;
  });
}
