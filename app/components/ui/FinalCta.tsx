import Button from "./Button";
import WhatsAppButton from "./WhatsAppButton";

interface FinalCtaProps {
  title: string;
  text: string;
  /** Pre-filled WhatsApp message (defaults to the page-aware one). */
  whatsappMessage?: string;
  whatsappLabel?: string;
  secondary?: { href: string; label: string };
  id?: string;
}

// End of a page: the aubergine sheet, which goes on with the footer.
export default function FinalCta({
  title,
  text,
  whatsappMessage,
  whatsappLabel,
  secondary = { href: "/contact", label: "Décrire mon projet" },
  id,
}: FinalCtaProps) {
  return (
    <section id={id} className="leaf finale deep">
      <div data-reveal className="gap-x-16 gap-y-10 grid lg:grid-cols-[1.35fr_1fr] wrap">
        <h2 className="max-w-[15ch] t-1">{title}</h2>
        <div className="self-end gap-8 grid">
          <p className="max-w-md lead">{text}</p>
          <div className="flex flex-wrap gap-3">
            <WhatsAppButton label={whatsappLabel} message={whatsappMessage} />
            <Button href={secondary.href} look="quiet">
              {secondary.label}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
