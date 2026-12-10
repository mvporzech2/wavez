import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { OAuthButtons } from "@/components/auth-forms";
import { IconArrowLeft } from "@/components/icons";
import { getAdmin, getClient } from "@/lib/auth";
import { authError } from "@/lib/auth-errors";
import { providerConfigured, safeNext } from "@/lib/oauth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Zaloguj się", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;

  if (await getAdmin()) redirect(safeNext(next, "/admin") ?? "/admin");
  if (await getClient()) redirect(safeNext(next, "/panel") ?? "/panel");

  const error = authError(sp.error);

  return (
    <div className="auth">
      <div className="auth-wrap">
        <Link href="/" className="back fade">
          <IconArrowLeft /> Strona główna
        </Link>
        <div className="auth-card rise">
          <div className="auth-head">
            <Link href="/" aria-label="WaveZ — strona główna">
              <Brand label="" />
            </Link>
            <div>
              <h1>Zaloguj się</h1>
              <p>Panel klienta WaveZ. Bez zakładania hasła — wystarczy konto Discord lub Google.</p>
            </div>
          </div>
          <div className="form">
            {error ? (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            ) : null}
            <OAuthButtons providers={{ discord: providerConfigured("discord"), google: providerConfigured("google") }} next={next} />
          </div>
          <p className="auth-note">
            Pierwsze logowanie automatycznie tworzy konto. Masz link do zamówienia od nas? Otwórz go — projekt przypisze się sam.
          </p>
        </div>
      </div>
    </div>
  );
}
