import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { db } from "./db";
import { readSession } from "./session";
import { CLIENT_COLUMNS } from "./constants";
import type { Identity } from "./oauth";
import type { Client } from "./types";

function envList(name: string) {
  return (process.env[name] ?? "")
    .split(/[\s,;]+/)
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);
}

/** Klucz administratora dla tożsamości z Discorda/Google albo null, jeśli to nie jest członek zespołu. */
export function adminKey(identity: Identity): string | null {
  if (identity.provider === "discord") {
    return envList("ADMIN_DISCORD_IDS").includes(identity.providerId) ? `discord:${identity.providerId}` : null;
  }
  if (identity.provider === "google" && identity.email && identity.emailVerified) {
    return envList("ADMIN_GOOGLE_EMAILS").includes(identity.email) ? `google:${identity.email}` : null;
  }
  return null;
}

function isAdminKey(key: string) {
  const idx = key.indexOf(":");
  if (idx < 1) return false;
  const provider = key.slice(0, idx);
  const value = key.slice(idx + 1).toLowerCase();
  if (provider === "discord") return envList("ADMIN_DISCORD_IDS").includes(value);
  if (provider === "google") return envList("ADMIN_GOOGLE_EMAILS").includes(value);
  return false;
}

/** ID klienta z podpisanego ciasteczka (bez zapytania do bazy) — do równoległych zapytań. */
export const sessionClientId = cache(async () => {
  const session = await readSession();
  return session?.role === "client" ? session.sub : null;
});

export const getAdmin = cache(async () => {
  const session = await readSession();
  if (!session || session.role !== "admin") return null;
  if (!isAdminKey(session.sub)) return null;
  return { key: session.sub, name: session.name, avatar: session.avatar };
});

export const getClient = cache(async (): Promise<Client | null> => {
  const session = await readSession();
  if (!session || session.role !== "client") return null;
  const { data } = await db().from("clients").select(CLIENT_COLUMNS).eq("id", session.sub).maybeSingle();
  if (!data || data.session_version !== session.ver) return null;
  return data as Client;
});

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/login");
  return admin;
}

export async function requireClient() {
  const client = await getClient();
  if (!client) redirect("/login");
  return client;
}
