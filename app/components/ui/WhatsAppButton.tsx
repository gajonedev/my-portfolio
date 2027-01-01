"use client";

import { usePathname } from "next/navigation";
import { whatsappUrl } from "@/data";
import { whatsappMessage } from "@/lib/acquisition";
import Button from "./Button";
import WhatsAppIcon from "./WhatsAppIcon";

// Opens WhatsApp with a message naming the page the visitor comes from,
// unless a message is given.
export default function WhatsAppButton({
  label = "Discuter sur WhatsApp",
  message,
  look,
  className,
}: {
  label?: string;
  message?: string;
  look?: "main" | "quiet";
  className?: string;
}) {
  const pathname = usePathname();
  return (
    <Button
      href={whatsappUrl(message || whatsappMessage(pathname))}
      look={look}
      className={className}
      icon={<WhatsAppIcon className="btn-icon" />}
    >
      {label}
    </Button>
  );
}
