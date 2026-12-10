import { NextResponse, type NextRequest } from "next/server";
import { adminKey, getClient } from "@/lib/auth";
import { claimInvite, findOrCreateClient, linkIdentity } from "@/lib/accounts";
import { appUrl, consumeFlow, fetchIdentity, isProvider, safeNext, type Identity } from "@/lib/oauth";
import { createSession } from "@/lib/session";

export const dynamic = "force-dynamic";

function go(path: string, params: Record<string, string | null> = {}) {
  const url = new URL(path, appUrl());
  for (const [key, value] of Object.entries(params)) if (value) url.searchParams.set(key, value);
  return NextResponse.redirect(url);
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ provider: string }> }) {
  const { provider } = await ctx.params;
  if (!isProvider(provider)) return go("/login", { error: "provider" });

  const params = req.nextUrl.searchParams;
  const flow = await consumeFlow(provider, params.get("state"));
  const back = flow?.invite ? `/invite/${flow.invite}` : flow?.link ? "/panel/account" : "/login";

  if (params.get("error")) return go(back, { error: "cancelled" });
  const code = params.get("code");
  if (!flow || !code) return go(back, { error: "state" });

  let identity: Identity;
  try {
    identity = await fetchIdentity(provider, code, flow.verifier);
  } catch {
    return go(back, { error: "provider" });
  }

  // Dołączenie drugiej metody logowania do konta, na którym klient jest już zalogowany.
  if (flow.link) {
    const current = await getClient();
    if (!current) return go("/login", { error: "state" });
    const linked = await linkIdentity(current.id, identity);
    return go("/panel/account", linked.error ? { error: linked.error } : { ok: provider });
  }

  // Członkowie zespołu (lista w .env) trafiają do panelu administratora.
  const admin = adminKey(identity);
  if (admin) {
    await createSession({ role: "admin", sub: admin, name: identity.name, avatar: identity.avatar });
    return go(safeNext(flow.next, "/admin") ?? "/admin");
  }

  const client = await findOrCreateClient(identity);
  if (!client) return go(back, { error: "account" });

  let target = safeNext(flow.next, "/panel") ?? "/panel";
  if (flow.invite) {
    const claimed = await claimInvite(flow.invite, client.id);
    target = claimed.productId ? `/panel/products/${claimed.productId}` : "/panel?invite=invalid";
  }

  await createSession({ role: "client", sub: client.id, ver: client.session_version });
  return go(target);
}
