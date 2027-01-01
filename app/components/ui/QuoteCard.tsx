import { testimonials } from "@/data/testimonials";
import { MoreLink } from "./Button";

// One testimonial, picked by name so each page can show a different voice.
export default function QuoteCard({ name }: { name: string }) {
  const voice = testimonials.find((item) => item.name === name);
  if (!voice) return null;
  return (
    <figure data-reveal className="quote-card">
      <blockquote>« {voice.quote.trim()} »</blockquote>
      <figcaption className="flex flex-wrap justify-between items-end gap-x-8 gap-y-4">
        <span className="grid">
          <span className="t-4">{voice.name}</span>
          <span className="note">{voice.role}</span>
        </span>
        {voice.projectSlug && <MoreLink href={`/projects/${voice.projectSlug}`}>Voir le projet</MoreLink>}
      </figcaption>
    </figure>
  );
}
