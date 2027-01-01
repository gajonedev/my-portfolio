import type { ReactNode } from "react";

/** Title of a section, with an optional text and an action on its right. */
export default function SectionHeading({
  title,
  text,
  action,
  id,
  className = "",
}: {
  title: string;
  text?: ReactNode;
  action?: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div
      data-reveal
      className={`flex flex-wrap justify-between items-end gap-x-16 gap-y-6 ${className}`}
    >
      <div className="grid gap-5 max-w-3xl">
        <h2 id={id} className="t-2">
          {title}
        </h2>
        {text && <p className="max-w-2xl lead">{text}</p>}
      </div>
      {action}
    </div>
  );
}
