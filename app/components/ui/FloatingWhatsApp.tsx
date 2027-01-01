"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { whatsappUrl } from "@/data";
import { whatsappMessage } from "@/lib/acquisition";
import WhatsAppIcon from "./WhatsAppIcon";

// WhatsApp from any page. It waits for the first scroll, and leaves when the
// end of the page shows its own WhatsApp button.
export default function FloatingWhatsApp() {
  const pathname = usePathname();
  const [away, setAway] = useState(true);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const end = document.querySelector(".finale, .footer");
      const ending = end ? end.getBoundingClientRect().top < window.innerHeight * 0.75 : false;
      // on a phone the cards of the story take the whole width
      const story = window.innerWidth < 640 && document.querySelector("[data-story]");
      const telling = story && story.getBoundingClientRect().bottom > window.innerHeight * 1.4;
      setAway(window.scrollY < window.innerHeight * 0.5 || ending || Boolean(telling));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  return (
    <a
      href={whatsappUrl(whatsappMessage(pathname))}
      target="_blank"
      rel="noopener noreferrer"
      data-floating-whatsapp
      data-away={away || undefined}
      aria-label="Discuter de mon projet sur WhatsApp"
      className="float"
    >
      <WhatsAppIcon className="w-6 h-6" />
      <span className="max-sm:hidden">WhatsApp</span>
    </a>
  );
}
