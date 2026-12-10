import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { signingKey } from "./session";

export type Provider = "discord" | "google";

export const PROVIDERS: Provider[] = ["discord", "google"];

export const PROVIDER_LABEL: Record<Provider, string> = {
  discord: "Discord",
  google: "Google",
};

export type Identity = {
  provider: Provider;
  providerId: string;
  email: string | null;
  emailVerified: boolean;
  name: string;
  handle: string;
  avatar: string | null;
};

type Flow = {
  state: string;
  provider: Provider;
  verifier: string;
  invite: string | null;
  next: string | null;
  link: boolean;
};

const FLOW_COOKIE = "wavez_oauth";
const FLOW_MAX_AGE = 60 * 10;
const TIMEOUT = 10_000;

export const INVITE_RE = /^[A-Za-z0-9_-]{20,128}$/;

export function isProvider(value: string): value is Provider {
  return (PROVIDERS as string[]).includes(value);
}

export function appUrl() {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

function credentials(provider: Provider) {
  const prefix = provider === "discord" ? "DISCORD" : "GOOGLE";
  const id = process.env[`${prefix}_CLIENT_ID`];
  const secret = process.env[`${prefix}_CLIENT_SECRET`];
  return id && secret ? { id, secret } : null;
}

export function providerConfigured(provider: Provider) {
  return credentials(provider) !== null;
}

function redirectUri(provider: Provider) {
  return `${appUrl()}/auth/${provider}/callback`;
}

export function safeNext(next: string | null | undefined, prefix: "/panel" | "/admin") {
  if (!next || next.length > 200) return null;
  if (!/^\/[A-Za-z0-9/_\-?=&.]*$/.test(next) || next.startsWith("//")) return null;
  if (next !== prefix && !next.startsWith(`${prefix}/`) && !next.startsWith(`${prefix}?`)) return null;
  return next;
}

export async function startFlow(provider: Provider, options: { invite: string | null; next: string | null; link: boolean }) {
  const creds = credentials(provider);
  if (!creds) throw new Error("Provider not configured");

  const flow: Flow = {
    state: randomBytes(24).toString("base64url"),
    provider,
    verifier: randomBytes(48).toString("base64url"),
    invite: options.invite && INVITE_RE.test(options.invite) ? options.invite : null,
    next: options.next,
    link: options.link,
  };

  const token = await new SignJWT({ ...flow })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${FLOW_MAX_AGE}s`)
    .sign(signingKey());

  const store = await cookies();
  store.set(FLOW_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/auth",
    maxAge: FLOW_MAX_AGE,
  });

  if (provider === "discord") {
    const url = new URL("https://discord.com/oauth2/authorize");
    url.searchParams.set("client_id", creds.id);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("redirect_uri", redirectUri(provider));
    url.searchParams.set("scope", "identify email");
    url.searchParams.set("state", flow.state);
    url.searchParams.set("prompt", "none");
    return url.toString();
  }

  const challenge = createHash("sha256").update(flow.verifier).digest("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", creds.id);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("redirect_uri", redirectUri(provider));
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", flow.state);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

export async function consumeFlow(provider: Provider, state: string | null): Promise<Flow | null> {
  const store = await cookies();
  const token = store.get(FLOW_COOKIE)?.value;
  store.set(FLOW_COOKIE, "", { path: "/auth", maxAge: 0 });
  if (!token || !state) return null;
  try {
    const { payload } = await jwtVerify(token, signingKey(), { algorithms: ["HS256"] });
    if (payload.provider !== provider || typeof payload.state !== "string" || typeof payload.verifier !== "string") return null;
    const a = Buffer.from(payload.state);
    const b = Buffer.from(state);
    if (a.length !== b.length || !a.equals(b)) return null;
    return {
      state: payload.state,
      provider,
      verifier: payload.verifier,
      invite: typeof payload.invite === "string" && INVITE_RE.test(payload.invite) ? payload.invite : null,
      next: typeof payload.next === "string" ? payload.next : null,
      link: payload.link === true,
    };
  } catch {
    return null;
  }
}

async function postForm(url: string, body: Record<string, string>) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams(body),
    signal: AbortSignal.timeout(TIMEOUT),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Token exchange failed: ${res.status}`);
  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) throw new Error("Missing access token");
  return data.access_token;
}

async function getJson<T>(url: string, accessToken: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Profile request failed: ${res.status}`);
  return (await res.json()) as T;
}

type DiscordUser = {
  id: string;
  username: string;
  global_name: string | null;
  avatar: string | null;
  email?: string | null;
  verified?: boolean;
};

type GoogleUser = {
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  given_name?: string;
  picture?: string;
};

export async function fetchIdentity(provider: Provider, code: string, verifier: string): Promise<Identity> {
  const creds = credentials(provider);
  if (!creds) throw new Error("Provider not configured");

  if (provider === "discord") {
    const token = await postForm("https://discord.com/api/oauth2/token", {
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri(provider),
      client_id: creds.id,
      client_secret: creds.secret,
    });
    const user = await getJson<DiscordUser>("https://discord.com/api/users/@me", token);
    if (!user.id || !/^\d{5,25}$/.test(user.id)) throw new Error("Invalid Discord profile");
    const avatar = user.avatar
      ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${user.avatar.startsWith("a_") ? "gif" : "png"}?size=128`
      : null;
    return {
      provider,
      providerId: user.id,
      email: user.email ? user.email.toLowerCase() : null,
      emailVerified: user.verified === true,
      name: (user.global_name || user.username || "Klient").slice(0, 80),
      handle: user.username || "klient",
      avatar,
    };
  }

  const token = await postForm("https://oauth2.googleapis.com/token", {
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri(provider),
    client_id: creds.id,
    client_secret: creds.secret,
    code_verifier: verifier,
  });
  const user = await getJson<GoogleUser>("https://openidconnect.googleapis.com/v1/userinfo", token);
  if (!user.sub) throw new Error("Invalid Google profile");
  const email = user.email ? user.email.toLowerCase() : null;
  return {
    provider,
    providerId: user.sub,
    email,
    emailVerified: user.email_verified === true,
    name: (user.name || user.given_name || email?.split("@")[0] || "Klient").slice(0, 80),
    handle: email?.split("@")[0] || user.given_name || "klient",
    avatar: user.picture && user.picture.startsWith("https://") ? user.picture : null,
  };
}
