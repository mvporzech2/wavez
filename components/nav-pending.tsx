"use client";

import { useLinkStatus } from "next/link";

/** Mały wskaźnik przy linku w menu, widoczny od kliknięcia do wczytania strony. */
export function NavPending() {
  const { pending } = useLinkStatus();
  return <span className={`nav-pending ${pending ? "on" : ""}`} aria-hidden />;
}
