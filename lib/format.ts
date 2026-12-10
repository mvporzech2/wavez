import type { Currency } from "./types";

export function money(value: number | null, currency: Currency) {
  if (value === null || value === undefined) return "Do ustalenia";
  return new Intl.NumberFormat("pl-PL", { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
}

export function date(value: string | null) {
  if (!value) return "Do ustalenia";
  return new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
}

export function dateTime(value: string) {
  return new Intl.DateTimeFormat("pl-PL", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function daysLeft(deadline: string | null) {
  if (!deadline) return null;
  const end = new Date(`${deadline}T23:59:59`);
  return Math.ceil((end.getTime() - Date.now()) / 86400000);
}

export function daysLeftLabel(deadline: string | null) {
  const days = daysLeft(deadline);
  if (days === null) return "Termin do ustalenia";
  if (days < 0) return `Po terminie ${Math.abs(days)} dni`;
  if (days === 0) return "Termin dzisiaj";
  if (days === 1) return "Został 1 dzień";
  return `Zostało ${days} dni`;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
