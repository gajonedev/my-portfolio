"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { contactHref, serviceFromPath } from "@/lib/acquisition";
import { navLinks } from "@/data";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import Button from "./ui/Button";
import ThemeToggle from "./ui/ThemeToggle";

// Every page except Accueil (the logo) and Contact (the button).
const menuLinks = navLinks.slice(1, 6);

export const isCurrent = (pathname: string, href: string) =>
  pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

// The open menu owns one history entry, so the phone's back button closes it
// instead of leaving the page. Every other way of closing pops that entry.
const MENU_STATE = "gajoneMenu";
const menuInHistory = () =>
  typeof window !== "undefined" && Boolean(window.history.state?.[MENU_STATE]);

export default function Header() {
  const [menu, setMenu] = useState<"closed" | "open" | "closing">("closed");
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const pendingHref = useRef<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const contact = contactHref(serviceFromPath(pathname), pathname);
  const isOpen = menu === "open";

  // Gone while reading down, back as soon as the page goes up.
  useEffect(() => {
    let previous = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - previous) < 6) return;
      setHidden(y > previous && y > 160);
      previous = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = useCallback(() => setMenu((state) => (state === "open" ? "closing" : state)), []);

  const openMenu = (button: HTMLButtonElement) => {
    const rect = button.getBoundingClientRect();
    setOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    setMenu("open");
    // keep Next.js' own state on the entry, only flag it as the menu
    window.history.pushState({ ...window.history.state, [MENU_STATE]: true }, "");
  };

  // Cross, Escape, resize: going back closes the menu (popstate below).
  const leaveMenu = useCallback(() => {
    if (menuInHistory()) window.history.back();
    else close();
  }, [close]);

  // A link: leave the menu entry first, then navigate, so the history keeps
  // no trace of the menu.
  const navigateFromMenu = (href: string) => {
    if (menuInHistory()) {
      pendingHref.current = href;
      window.history.back();
    } else {
      close();
      router.push(href);
    }
  };

  // A reload while the menu was open leaves a flagged entry: unflag it.
  useEffect(() => {
    if (!menuInHistory()) return;
    const state = { ...window.history.state };
    delete state[MENU_STATE];
    window.history.replaceState(state, "");
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onPop = () => {
      close();
      const href = pendingHref.current;
      pendingHref.current = null;
      if (href) router.push(href);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [isOpen, router, close]);

  // The closing circle removes the menu when it ends; this is the safety net.
  useEffect(() => {
    if (menu !== "closing") return;
    const timer = setTimeout(() => setMenu("closed"), 650);
    return () => clearTimeout(timer);
  }, [menu]);

  // Move focus into the menu, trap Tab and restore focus when it closes.
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    const background = [
      document.getElementById("main-content"),
      trigger?.closest("header"),
      document.querySelector("footer"),
      document.querySelector("[data-floating-whatsapp]"),
    ].filter((element): element is HTMLElement => element instanceof HTMLElement);
    const previousInert = background.map((element) => element.inert);
    background.forEach((element) => {
      element.inert = true;
    });
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        leaveMenu();
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") || [],
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    const onResize = () => {
      if (window.matchMedia("(min-width: 64rem)").matches) leaveMenu();
    };
    document.addEventListener("keydown", handleKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      background.forEach((element, index) => {
        element.inert = previousInert[index];
      });
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("resize", onResize);
      trigger?.focus();
    };
  }, [isOpen, leaveMenu]);

  return (
    <>
      <header
        className="header"
        data-hidden={hidden || undefined}
        data-scrolled={scrolled || undefined}
      >
        <div className="wrap header-bar">
          <Link href="/" aria-label="gajone, accueil" className="logo">
            <Logo />
          </Link>

          <nav aria-label="Navigation principale" className="nav">
            {menuLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 lg:gap-3">
            <ThemeToggle />
            <Button href={contact} small className="max-lg:hidden">
              Parler de mon projet
            </Button>
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
              aria-label="Ouvrir le menu"
              onClick={(event) => openMenu(event.currentTarget)}
              className="lg:hidden -mr-2.5 round-button burger"
            >
              <span />
            </button>
          </div>
        </div>
      </header>

      {menu !== "closed" && (
        <MobileMenu
          pathname={pathname}
          contactHref={contact}
          origin={origin}
          closing={menu === "closing"}
          dialogRef={dialogRef}
          onClose={leaveMenu}
          onClosed={() => setMenu("closed")}
          onNavigate={navigateFromMenu}
        />
      )}
    </>
  );
}
