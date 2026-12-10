import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const COOKIE = "wavez_session";
const MAX_AGE = 60 * 60 * 24 * 7;

export type Session =
  | { role: "admin"; sub: string; name: string; avatar: string | null }
  | { role: "client"; sub: string; ver: number };

export function signingKey() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET musi miec co najmniej 32 znaki");
  return new TextEncoder().encode(value);
}

export async function createSession(session: Session) {
  const token = await new SignJWT({ ...session })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(signingKey());
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function readSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, signingKey(), { algorithms: ["HS256"] });
    if (payload.role === "admin" && typeof payload.sub === "string") {
      return {
        role: "admin",
        sub: payload.sub,
        name: typeof payload.name === "string" && payload.name ? payload.name : "Administrator",
        avatar: typeof payload.avatar === "string" ? payload.avatar : null,
      };
    }
    if (payload.role === "client" && typeof payload.sub === "string" && typeof payload.ver === "number") {
      return { role: "client", sub: payload.sub, ver: payload.ver };
    }
    return null;
  } catch {
    return null;
  }
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE);
}
