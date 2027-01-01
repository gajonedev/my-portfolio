import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

interface ButtonProps {
  href: string;
  children: ReactNode;
  /** "quiet" for the second choice next to a main button. */
  look?: "main" | "quiet";
  small?: boolean;
  /** Takes the place of the dot, which then only shows when pointed at. */
  icon?: ReactNode;
  className?: string;
}

const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href);

export default function Button({
  href,
  children,
  look = "main",
  small,
  icon,
  className = "",
}: ButtonProps) {
  const classes = `btn${look === "quiet" ? " btn-quiet" : ""}${small ? " btn-small" : ""} ${className}`;
  const content = (
    <>
      <span aria-hidden="true" className={icon ? "btn-dot btn-seed" : "btn-dot"} />
      {icon}
      {children}
    </>
  );
  if (!isExternal(href))
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  return (
    <a
      href={href}
      className={classes}
      {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {content}
    </a>
  );
}

/** Link in the flow of a page, underlined by the road. */
export function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  const content = (
    <>
      {children}
      <ArrowRight aria-hidden="true" strokeWidth={1.8} />
    </>
  );
  return isExternal(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="more">
      {content}
    </a>
  ) : (
    <Link href={href} className="more">
      {content}
    </Link>
  );
}
