import "server-only";

export const USERNAME_RE = /^[a-z0-9._-]{3,32}$/;
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function text(form: FormData, key: string, max: number) {
  const value = form.get(key);
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export function optionalText(form: FormData, key: string, max: number) {
  const value = text(form, key, max);
  return value.length ? value : null;
}

export function number(form: FormData, key: string) {
  const raw = text(form, key, 32).replace(/\s/g, "").replace(",", ".");
  if (!raw) return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0 || value > 9999999999) return null;
  return Math.round(value * 100) / 100;
}

export function dateValue(form: FormData, key: string) {
  const value = text(form, key, 10);
  if (!DATE_RE.test(value)) return null;
  return Number.isNaN(new Date(value).getTime()) ? null : value;
}

export function url(form: FormData, key: string) {
  const value = text(form, key, 500);
  if (!value) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function oneOf<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

export function list(form: FormData, key: string, maxItems: number, maxLen: number) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const entry of form.getAll(key)) {
    if (typeof entry !== "string") continue;
    const value = entry.trim().slice(0, maxLen);
    const id = value.toLowerCase();
    if (!value || seen.has(id)) continue;
    seen.add(id);
    out.push(value);
    if (out.length >= maxItems) break;
  }
  return out;
}
