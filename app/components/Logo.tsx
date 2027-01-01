/* eslint-disable @next/next/no-img-element -- SVG files served as they are */

// The logo files are used untouched: one for light backgrounds, one for dark.
export default function Logo({
  on = "page",
  className = "",
}: {
  /** "page" follows the theme, "deep" is always on aubergine. */
  on?: "page" | "deep";
  className?: string;
}) {
  const size = { width: 711, height: 216 };
  if (on === "deep")
    return <img src="/brand/gajone-logo-fond-sombre.svg" alt="gajone" {...size} className={className} />;
  return (
    <>
      <img src="/brand/gajone-logo.svg" alt="gajone" {...size} className={`by-day ${className}`} />
      <img src="/brand/gajone-logo-fond-sombre.svg" alt="gajone" {...size} className={`by-night ${className}`} />
    </>
  );
}
