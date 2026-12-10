import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteClientAction } from "@/app/actions/admin";
import { StatusBadge, TicketBadge } from "@/components/badges";
import { Avatar } from "@/components/avatar";
import { ClientDetailsForm, SignOutClientForm } from "@/components/client-forms";
import { IconArrowLeft, IconDiscord, IconGoogle, IconTrash } from "@/components/icons";
import { Submit } from "@/components/submit";
import { requireAdmin } from "@/lib/auth";
import { CLIENT_COLUMNS } from "@/lib/constants";
import { db } from "@/lib/db";
import { date, dateTime, money } from "@/lib/format";
import { UUID_RE } from "@/lib/validate";
import type { Client, Product, Ticket } from "@/lib/types";

export const metadata = { title: "Klient" };

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

export default async function AdminClientPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const { data } = await db().from("clients").select(CLIENT_COLUMNS).eq("id", id).maybeSingle();
  if (!data) notFound();
  const client = data as Client;

  const [productsRes, ticketsRes] = await Promise.all([
    db().from("products").select("*").eq("client_id", id).order("created_at", { ascending: false }),
    db().from("tickets").select("*").eq("client_id", id).order("updated_at", { ascending: false }),
  ]);
  const products = (productsRes.data ?? []) as Product[];
  const tickets = (ticketsRes.data ?? []) as Ticket[];

  return (
    <div className="page">
      <div>
        <Link href="/admin/clients" className="back fade">
          <IconArrowLeft /> Klienci
        </Link>
        <div className="page-head rise">
          <div>
            <h1 className="inline">
              <Avatar name={client.display_name || client.username} src={client.avatar_url} />
              {client.display_name || client.username}
            </h1>
            <p>
              @{client.username} · dołączył {date(client.created_at)}
            </p>
          </div>
          <Link href={`/admin/products/new?client=${client.id}`} className="btn btn-primary">
            Nowy produkt dla klienta
          </Link>
        </div>
      </div>

      <div className="detail">
        <div className="stack">
          <section className="card rise" style={i(1)}>
            <div className="card-head">
              <h2>Produkty</h2>
              <span className="muted">{products.length}</span>
            </div>
            {products.length ? (
              <div className="ticket-list">
                {products.map((p) => (
                  <Link key={p.id} href={`/admin/products/${p.id}`} className="ticket-item">
                    <div>
                      <strong>{p.name}</strong>
                      <span className="sub">
                        {money(p.price, p.currency)} · termin {date(p.deadline)}
                      </span>
                    </div>
                    <StatusBadge status={p.status} />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="empty small">Brak produktów</div>
            )}
          </section>

          <section className="card rise" style={i(2)}>
            <div className="card-head">
              <h2>Zgłoszenia</h2>
              <span className="muted">{tickets.length}</span>
            </div>
            {tickets.length ? (
              <div className="ticket-list">
                {tickets.map((t) => (
                  <Link key={t.id} href={`/admin/tickets/${t.id}`} className="ticket-item">
                    <div>
                      <strong>{t.subject}</strong>
                      <span className="sub">{dateTime(t.updated_at)}</span>
                    </div>
                    <TicketBadge status={t.status} />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="empty small">Brak zgłoszeń</div>
            )}
          </section>
        </div>

        <div className="stack">
          <section className="card rise" style={i(1)}>
            <div className="card-head">
              <h2>Dane</h2>
            </div>
            <ClientDetailsForm client={client} />
          </section>

          <section className="card rise" style={i(2)}>
            <div className="card-head">
              <h2>Logowanie</h2>
            </div>
            <div className="links" style={{ marginBottom: 14 }}>
              <div className="link-row">
                <IconDiscord className="method-icon m-discord" />
                <span>Discord</span>
                <span className="ext muted mono" style={{ fontSize: 12.5 }}>{client.discord_id ?? "Niepołączony"}</span>
              </div>
              <div className="link-row">
                <IconGoogle className="method-icon m-google" />
                <span>Google</span>
                <span className="ext muted" style={{ fontSize: 12.5 }}>{client.google_id ? "Połączony" : "Niepołączony"}</span>
              </div>
            </div>
            <SignOutClientForm clientId={client.id} />
          </section>

          <section className="card rise" style={i(3)}>
            <div className="card-head">
              <h2>Strefa niebezpieczna</h2>
            </div>
            <p className="muted" style={{ fontSize: 13.5, marginBottom: 14 }}>
              Konto i zgłoszenia zostaną usunięte. Produkty zostaną odpięte od klienta.
            </p>
            <form action={deleteClientAction}>
              <input type="hidden" name="id" value={client.id} />
              <Submit className="btn btn-danger btn-block" confirm="Usunąć konto klienta? Tego nie da się cofnąć.">
                <IconTrash /> Usuń konto
              </Submit>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
