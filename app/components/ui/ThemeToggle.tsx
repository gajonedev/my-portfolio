"use client";

import { toggleTheme } from "@/lib/theme";
import { useTheme } from "@/lib/use-theme";

// Sun at night, crescent by day: the icon shows the theme a click leads to.
// Both are the same disc, drawn from CSS (.theme-toggle), so the right one is
// there on the first paint.
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const label =
    useTheme() === "light" ? "Passer au thème sombre" : "Passer au thème clair";

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        toggleTheme({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        });
      }}
      className={`theme-toggle ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <mask id="theme-toggle-mask">
          <rect width="24" height="24" fill="#fff" />
          <circle className="theme-toggle-bite" cx="17" cy="7.5" r="7" fill="#000" />
        </mask>
        <circle
          className="theme-toggle-disc"
          cx="12"
          cy="12"
          r="8"
          fill="currentColor"
          mask="url(#theme-toggle-mask)"
        />
        <path
          className="theme-toggle-rays"
          d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
