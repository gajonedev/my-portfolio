"use client";

import Link from "next/link";
import type { CSSProperties, MouseEvent, RefObject } from "react";
import { contactInfo, navLinks, socialLinks, whatsappUrl } from "@/data";
import { isCurrent } from "./Header";
import Logo from "./Logo";
import Button from "./ui/Button";
import WhatsAppIcon from "./ui/WhatsAppIcon";

interface MobileMenuProps {
  pathname: string;
  contactHref: string;
  /** Centre of the menu button: the screen opens in a circle from there. */
  origin: { x: number; y: number };
  closing: boolean;
  dialogRef: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  /** The closing circle is over. */
  onClosed: () => void;
  /** Internal links: closes the menu, then navigates (see Header). */
  onNavigate: (href: string) => void;
}

export default function MobileMenu({
  pathname,
  contactHref,
  origin,
  closing,
  dialogRef,
  onClose,
  onClosed,
  onNavigate,
}: MobileMenuProps) {
  // Let modified clicks (new tab, new window) behave as usual.
  const go = (href: string) => (event: MouseEvent<HTMLElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.button !== 0) return;
    event.preventDefault();
    onNavigate(href);
  };

  const reach = Math.hypot(
    Math.max(origin.x, window.innerWidth - origin.x),
    Math.max(origin.y, window.innerHeight - origin.y),
  );

  return (
    <div
      ref={dialogRef}
      id="mobile-navigation"
      role="dialog"
      aria-modal="true"
      aria-label="Menu de navigation"
      data-closing={closing || undefined}
      onAnimationEnd={(event) => {
        if (closing && event.target === event.currentTarget) onClosed();
      }}
      className="lg:hidden menu deep"
      style={
        {
          "--x": `${origin.x}px`,
          "--y": `${origin.y}px`,
          "--reach": `${Math.ceil(reach) + 2}px`,
        } as CSSProperties
      }
    >
      <div className="wrap menu-inner">
        {/* same bar as the header, so the cross sits where the button was */}
        <div className="header-bar">
          <Link href="/" onClick={go("/")} aria-label="gajone, accueil" className="logo">
            <Logo on="deep" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le menu"
            data-open
            className="-mr-2.5 round-button burger"
          >
            <span />
          </button>
        </div>

        <nav aria-label="Navigation principale" className="my-auto py-6">
          <ul className="menu-links">
            {navLinks.map((link, index) => {
              const href = link.href === "/contact" ? contactHref : link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={href}
                    onClick={go(href)}
                    aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
                    style={{ "--i": index } as CSSProperties}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="gap-5 grid pb-8 menu-foot">
          <span onClick={go(contactHref)} className="grid">
            <Button href={contactHref}>Parler de mon projet</Button>
          </span>
          <div className="flex flex-wrap justify-between gap-x-6 gap-y-1">
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 min-h-11"
            >
              <WhatsAppIcon className="w-5 h-5 text-accent" />
              {contactInfo.phone}
            </a>
            <ul className="flex gap-5 text-soft">
              {socialLinks.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center min-h-11"
                  >
                    {social.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
