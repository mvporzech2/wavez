"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Brand } from "./brand";
import { Avatar } from "./avatar";
import { NavPending } from "./nav-pending";
import { IconBox, IconChat, IconGrid, IconHome, IconLogout, IconMenu, IconUser, IconUsers } from "./icons";
import { logoutAction } from "@/app/actions/auth";

type NavItem = { href: string; label: string; icon: "box" | "chat" | "grid" | "users" | "user"; count?: number; exact?: boolean };

const ICONS = { box: IconBox, chat: IconChat, grid: IconGrid, users: IconUsers, user: IconUser };

export function Shell({
  nav,
  user,
  role,
  suffix,
  children,
}: {
  nav: NavItem[];
  user: { name: string; avatar?: string | null };
  role: string;
  suffix?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <Link href={nav[0]?.href ?? "/"} aria-label="WaveZ Panel">
          <Brand suffix={suffix} />
        </Link>
        <nav className="nav" aria-label="Nawigacja">
          {nav.map((item) => {
            const Icon = ICONS[item.icon];
            const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href} className={`nav-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}>
                <Icon />
                {item.label}
                {item.count ? <span className="count">{item.count}</span> : null}
                <NavPending />
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <div className="me">
            <Avatar name={user.name} src={user.avatar} className={role === "Administrator" ? "pinkish" : ""} />
            <div className="me-info">
              <strong>{user.name}</strong>
              <span>{role}</span>
            </div>
          </div>
          <Link href="/" className="btn btn-ghost logout">
            <IconHome />
            Strona WaveZ
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-ghost logout">
              <IconLogout />
              Wyloguj
            </button>
          </form>
        </div>
      </aside>
      {open ? <div className="scrim" onClick={() => setOpen(false)} aria-hidden /> : null}
      <div>
        <div className="mobile-bar">
          <Brand />
          <button type="button" className="icon-btn" onClick={() => setOpen(true)} aria-label="Otwórz menu">
            <IconMenu />
          </button>
        </div>
        <main className="main">{children}</main>
      </div>
    </div>
  );
}
