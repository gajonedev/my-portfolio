import { readFileSync } from "node:fs";
import { join } from "node:path";
import { introScript } from "@/lib/intro";

// Markup of the entrance. Hidden unless the inline script of <head> asked for
// it (lib/intro.ts). The logo is the drawing of the file itself, put in the page
// at build time so that no lost request can cancel the entrance. A mask that
// follows the stroke of the G uncovers it, then its letters rise in turn.
const LOGO = readFileSync(join(process.cwd(), "public/brand/gajone-logo-fond-sombre.svg"), "utf8")
  .match(/<path [^>]+>/g)!
  .join("");

const LETTERS = [
  "M250 20H354V236H250Z",
  "M354 20H446V185H430V236H354Z",
  "M446 20H475V236H430V185H446Z",
  "M475 20H562V236H475Z",
  "M562 20H639V236H562Z",
  "M639 20H731V236H639Z",
];

export default function Intro() {
  const area = { x: 20, y: 20, width: 711, height: 216 };
  return (
    <>
      <div id="intro" aria-hidden="true" className="intro" suppressHydrationWarning>
        <svg viewBox="20 20 711 216" className="intro-logo">
          <mask id="intro-trace" maskUnits="userSpaceOnUse" {...area}>
            <path
              data-trace
              suppressHydrationWarning
              d="M146 144 H210.5 A84 84 0 1 1 131 44"
              pathLength={1}
              fill="none"
              stroke="#fff"
              strokeWidth={40}
              strokeLinecap="round"
              strokeDasharray="1 2"
              strokeDashoffset={1}
            />
          </mask>
          <clipPath id="intro-word">
            <rect x={250} y={20} width={481} height={194} />
          </clipPath>
          {LETTERS.map((shape, index) => (
            <clipPath key={shape} id={`intro-letter-${index}`}>
              <path d={shape} />
            </clipPath>
          ))}
          <defs>
            <g id="intro-drawing" dangerouslySetInnerHTML={{ __html: LOGO }} />
          </defs>
          <g mask="url(#intro-trace)">
            <use href="#intro-drawing" />
          </g>
          <g clipPath="url(#intro-word)">
            {LETTERS.map((shape, index) => (
              <use
                key={shape}
                href="#intro-drawing"
                clipPath={`url(#intro-letter-${index})`}
                className="intro-letter"
                style={{ "--i": index } as React.CSSProperties}
              />
            ))}
          </g>
        </svg>
        <span data-ball className="intro-ball" suppressHydrationWarning />
      </div>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
    </>
  );
}
