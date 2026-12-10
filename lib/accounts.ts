import "server-only";
import { createHash, randomInt } from "node:crypto";
import { db } from "./db";
import { CLIENT_COLUMNS } from "./constants";
import { USERNAME_RE } from "./validate";
import type { Identity, Provider } from "./oauth";
import type { Client } from "./types";

const COLUMN: Record<Provider, "discord_id" | "google_id"> = {
  discord: "discord_id",
  google: "google_id",
};

function baseUsername(identity: Identity) {
  const cleaned = identity.handle
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "")
    .replace(/^[._-]+|[._-]+$/g, "")
    .slice(0, 24);
  return cleaned.length >= 3 ? cleaned : `klient${cleaned}`.slice(0, 24);
}

function reservedUsername(username: string) {
  return ["admin", "administrator", "wavez", "support", "root"].includes(username);
}

async function insertClient(identity: Identity): Promise<Client | null> {
  const base = baseUsername(identity);
  for (let attempt = 0; attempt < 6; attempt++) {
    const username = attempt === 0 && !reservedUsername(base) ? base : `${base.slice(0, 22)}${randomInt(1000, 99999)}`;
    if (!USERNAME_RE.test(username)) continue;
    const { data, error } = await db()
      .from("clients")
      .insert({
        username,
        display_name: identity.name,
        email: identity.emailVerified ? identity.email : null,
        avatar_url: identity.avatar,
        [COLUMN[identity.provider]]: identity.providerId,
        last_login_at: new Date().toISOString(),
      })
      .select(CLIENT_COLUMNS)
      .single();
    if (!error && data) return data as Client;
    if (error?.code !== "23505") return null;
    // Konflikt: albo zajęta nazwa użytkownika, albo równoległe logowanie tym samym kontem.
    const existing = await findByProvider(identity);
    if (existing) return existing;
  }
  return null;
}

async function findByProvider(identity: Identity) {
  const { data } = await db().from("clients").select(CLIENT_COLUMNS).eq(COLUMN[identity.provider], identity.providerId).maybeSingle();
  return (data as Client | null) ?? null;
}

/**
 * Znajduje klienta po koncie Discord/Google. Jeśli go nie ma, a e-mail jest potwierdzony,
 * łączy z istniejącym kontem o tym samym adresie (np. konto założone wcześniej hasłem
 * albo drugim dostawcą). W ostateczności tworzy nowe konto.
 */
export async function findOrCreateClient(identity: Identity): Promise<Client | null> {
  const existing = await findByProvider(identity);
  if (existing) {
    await db()
      .from("clients")
      .update({ last_login_at: new Date().toISOString(), avatar_url: identity.avatar ?? existing.avatar_url })
      .eq("id", existing.id);
    return existing;
  }

  if (identity.email && identity.emailVerified) {
    const { data } = await db()
      .from("clients")
      .select(CLIENT_COLUMNS)
      .eq("email", identity.email)
      .is(COLUMN[identity.provider], null)
      .limit(1)
      .maybeSingle();
    if (data) {
      const linked = await linkIdentity((data as Client).id, identity);
      if (!linked.error) return { ...(data as Client), [COLUMN[identity.provider]]: identity.providerId };
    }
  }

  return insertClient(identity);
}

export async function linkIdentity(clientId: string, identity: Identity): Promise<{ error?: string }> {
  const column = COLUMN[identity.provider];
  const owner = await findByProvider(identity);
  if (owner && owner.id !== clientId) return { error: "taken" };
  if (owner) return {};
  const { data: current } = await db().from("clients").select("avatar_url, email").eq("id", clientId).maybeSingle();
  const { error } = await db()
    .from("clients")
    .update({
      [column]: identity.providerId,
      avatar_url: current?.avatar_url ?? identity.avatar,
      email: current?.email ?? (identity.emailVerified ? identity.email : null),
      last_login_at: new Date().toISOString(),
    })
    .eq("id", clientId);
  if (error) return { error: error.code === "23505" ? "taken" : "account" };
  return {};
}

export async function claimInvite(token: string, clientId: string): Promise<{ productId?: string; error?: string }> {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const { data, error } = await db().rpc("claim_invite", { p_token_hash: tokenHash, p_client_id: clientId });
  if (error) return { error: error.message.includes("INVITE_INVALID") ? "invite" : "account" };
  return { productId: data as string };
}
