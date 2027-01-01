import type { ReactNode } from "react";

interface SectionWrapperProps {
  children: ReactNode;
  /**
   * Kept for compatibility: every section shares the background of the theme
   * and is told apart by the lit divider at its top edge.
   */
  variant?: "dark" | "light";
  id?: string;
  className?: string;
  /** Older option, the divider now always has its lit center. */
  beam?: boolean;
}

/**
 * Full-bleed section of the "horizon" design, with the thin lit divider of the
 * home page (.home-divider).
 */
export default function SectionWrapper({
  children,
  id,
  className = "",
}: SectionWrapperProps) {
  return (
    <section
      id={id}
      className={`home-divider relative bg-background text-foreground ${className}`}
    >
      {children}
    </section>
  );
}
