import { Avatar } from "@/components/avatar";
import { OAuthButtons } from "@/components/auth-forms";
import { IconCheck, IconDiscord, IconGoogle } from "@/components/icons";
import { requireClient } from "@/lib/auth";
import { authError } from "@/lib/auth-errors";
import { date } from "@/lib/format";
import { providerConfigured } from "@/lib/oauth";

export const metadata = { title: "Konto" };

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

export default async function AccountPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const client = await requireClient();
  const sp = await searchParams;
  const error = authError(sp.error);
  const name = client.display_name || client.username;
  const providers = { discord: providerConfigured("discord"), google: providerConfigured("google") };

  const methods = [
    { id: "discord" as const, label: "Discord", Icon: IconDiscord, linked: Boolean(client.discord_id) },
    { id: "google" as const, label: "Google", Icon: IconGoogle, linked: Boolean(client.google_id) },
  ];

  return (
    <div className="page">
      <div className="page-head rise">
        <div>
          <h1>Konto</h1>
          <p>Twoje dane i metody logowania.</p>
        </div>
      </div>

      {error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : null}
      {sp.ok ? (
        <div className="alert alert-ok" role="status">
          Konto zostało połączone. Możesz logować się obiema metodami.
        </div>
      ) : null}

      <div className="split">
        <section className="card rise" style={i(1)}>
          <div className="account-id">
            <Avatar name={name} src={client.avatar_url} className="avatar-lg" />
            <div>
              <h2>{name}</h2>
              <p className="muted">
                @{client.username} · konto od {date(client.created_at)}
              </p>
            </div>
          </div>
          <div className="divider" />
          <div className="facts">
            <div className="fact">
              <span>E-mail</span>
              <strong>{client.email || "Nie podano"}</strong>
            </div>
            <div className="fact">
              <span>Nazwa użytkownika</span>
              <strong className="mono">@{client.username}</strong>
            </div>
          </div>
        </section>

        <section className="card rise" style={i(2)}>
          <div className="card-head">
            <h2>Metody logowania</h2>
          </div>
          <div className="links">
            {methods.map(({ id, label, Icon, linked }) => (
              <div key={id} className={`link-row method ${linked ? "on" : ""}`}>
                <Icon className={`method-icon m-${id}`} />
                <span>{label}</span>
                {linked ? (
                  <span className="badge s-delivered ext">
                    <IconCheck /> Połączone
                  </span>
                ) : (
                  <span className="ext">
                    <OAuthButtons providers={providers} only={id} link />
                  </span>
                )}
              </div>
            ))}
          </div>
          <p className="hint" style={{ marginTop: 14 }}>
            Połącz oba konta, żeby móc logować się dowolnym z nich.
          </p>
        </section>
      </div>
    </div>
  );
}
