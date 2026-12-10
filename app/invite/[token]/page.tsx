import Link from "next/link";
import { createHash } from "node:crypto";
import { Brand } from "@/components/brand";
import { ClaimInviteForm, OAuthButtons } from "@/components/auth-forms";
import { getClient } from "@/lib/auth";
import { authError } from "@/lib/auth-errors";
import { db } from "@/lib/db";
import { INVITE_RE, providerConfigured } from "@/lib/oauth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Twoje zamówienie", robots: { index: false, follow: false } };

async function findInvite(token: string) {
  if (!INVITE_RE.test(token)) return null;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const { data } = await db()
    .from("invites")
    .select("id, expires_at, used_at, revoked, products(name, category)")
    .eq("token_hash", tokenHash)
    .maybeSingle();
  if (!data || data.used_at || data.revoked || new Date(data.expires_at) < new Date()) return null;
  const product = Array.isArray(data.products) ? data.products[0] : data.products;
  return { product: product as { name: string; category: string | null } | null };
}

export default async function InvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { token } = await params;
  const sp = await searchParams;
  const [invite, client] = await Promise.all([findInvite(token), getClient()]);
  const error = authError(sp.error);

  return (
    <div className="auth">
      <div className="auth-card rise">
        <div className="auth-head">
          <Link href="/" aria-label="WaveZ — strona główna">
            <Brand label="" />
          </Link>
          {invite ? (
            <>
              <div>
                <h1>Twoje zamówienie</h1>
                <p>Zaloguj się przez Discord lub Google, a projekt zostanie przypisany do Twojego konta.</p>
              </div>
              {invite.product ? (
                <div className="invite-product">
                  <span>{invite.product.category || "Projekt"}</span>
                  <strong>{invite.product.name}</strong>
                </div>
              ) : null}
            </>
          ) : (
            <div>
              <h1>Link nieaktywny</h1>
              <p>Ten link wygasł lub został już wykorzystany. Skontaktuj się z nami po nowy.</p>
            </div>
          )}
        </div>
        {invite ? (
          <div className="form">
            {error ? (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            ) : null}
            {client ? (
              <>
                <ClaimInviteForm token={token} name={client.display_name || client.username} />
                <div className="or">
                  <span>albo użyj innego konta</span>
                </div>
              </>
            ) : null}
            <OAuthButtons providers={{ discord: providerConfigured("discord"), google: providerConfigured("google") }} invite={token} />
          </div>
        ) : (
          <Link href="/login" className="btn btn-ghost btn-block">
            Przejdź do logowania
          </Link>
        )}
      </div>
    </div>
  );
}
