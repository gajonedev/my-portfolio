import { introScript } from "@/lib/intro";

// Markup of the entrance. Hidden unless the inline script of <head> asked for
// it (lib/intro.ts). The logo is the untouched file, uncovered by a mask that
// follows the stroke of the G.
export default function Intro() {
  const area = { x: 20, y: 20, width: 711, height: 216 };
  const logo = "/brand/gajone-logo-fond-sombre.svg";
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
          <mask id="intro-word" maskUnits="userSpaceOnUse" {...area}>
            <rect x={250} y={20} width={481} height={216} fill="#fff" className="intro-wipe" />
          </mask>
          <image href={logo} {...area} mask="url(#intro-trace)" />
          <g mask="url(#intro-word)">
            <image href={logo} {...area} className="intro-word" />
          </g>
        </svg>
        <span data-ball className="intro-ball" suppressHydrationWarning />
      </div>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
    </>
  );
}
