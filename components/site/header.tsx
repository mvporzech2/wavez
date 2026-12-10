"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Brand } from "../brand";
import { Avatar } from "../avatar";
import { IconArrowRight, IconMenu, IconX } from "../icons";

export type HeaderUser = { name: string; avatar: string | null; href: string } | null;

const LINKS = [
  { href: "#uslugi", label: "Usługi" },
  { href: "#proces", label: "Proces" },
  { href: "#panel", label: "Panel klienta" },
  { href: "#faq", label: "FAQ" },
  { href: "#kontakt", label: "Kontakt" },
];

export function SiteHeader({ user }: { user: HeaderUser }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      if (window.scrollY < window.innerHeight * 0.5) setActive(null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = LINKS.map((l) => document.querySelector(l.href)).filter(Boolean) as Element[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
      <div className="site-header-bar">
        <Link href="/" aria-label="WaveZ — strona główna" onClick={() => setOpen(false)}>
          <Brand label="" />
        </Link>
        <nav className="site-nav" aria-label="Sekcje strony">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className={active === l.href ? "active" : ""}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="site-actions">
          {user ? (
            <Link href={user.href} className="btn btn-ghost user-btn">
              <Avatar name={user.name} src={user.avatar} />
              <span>Mój panel</span>
            </Link>
          ) : (
            <Link href="/login" className="btn btn-primary">
              Zaloguj się
              <IconArrowRight />
            </Link>
          )}
          <button type="button" className="icon-btn menu-btn" onClick={() => setOpen((v) => !v)} aria-label={open ? "Zamknij menu" : "Otwórz menu"} aria-expanded={open}>
            {open ? <IconX /> : <IconMenu />}
          </button>
        </div>
      </div>
      <div className="site-menu" hidden={!open}>
        {LINKS.map((l, i) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)} style={{ "--i": i } as React.CSSProperties}>
            {l.label}
            <IconArrowRight />
          </a>
        ))}
      </div>
    </header>
  );
}
