import { Fragment } from "react";

// The words of a page title, each in its own window: they rise one after the
// other as the entrance leaves (lib/intro.ts), and never move otherwise. Words
// joined by a no-break space rise together.
export default function Rise({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(" ").map((word, index) => (
    <Fragment key={index}>
      {index > 0 && " "}
      <span className="rise" style={{ "--i": Math.min(from + index, 12) } as React.CSSProperties}>
        <span>{word}</span>
      </span>
    </Fragment>
  ));
}
