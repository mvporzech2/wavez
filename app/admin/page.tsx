import Link from "next/link";
import { StatusBadge, TicketBadge } from "@/components/badges";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime, daysLeftLabel, money } from "@/lib/format";
import type { Product, Ticket } from "@/lib/types";

export const metadata = { title: "Przegląd" };

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

export default async function AdminHome() {
  await requireAdmin();
  const [productsRes, clientsRes, ticketsRes] = await Promise.all([
    db().from("products").select("*").order("updated_at", { ascending: false }),
    db().from("clients").select("id", { count: "exact", head: true }),
    db().from("tickets").select("*, clients(username)").neq("status", "closed").order("updated_at", { ascending: false }).limit(6),
  ]);
  const products = (productsRes.data ?? []) as Product[];
  const tickets = (ticketsRes.data ?? []) as (Ticket & { clients: { username: string } | null })[];

  const active = products.filter((p) => !["delivered", "cancelled"].includes(p.status));
  const revenue = products
    .filter((p) => p.status !== "cancelled" && p.currency === "PLN" && p.price)
    .reduce((sum, p) => sum + Number(p.price), 0);
  const upcoming = active
    .filter((p) => p.deadline)
    .sort((a, b) => (a.deadline! < b.deadline! ? -1 : 1))
    .slice(0, 6);

  return (
    <div className="page">
      <div className="page-head rise">
        <div>
          <h1>
            <span className="silver">Przegląd</span>
          </h1>
          <p>Stan wszystkich projektów w jednym miejscu.</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary">
          Nowy produkt
        </Link>
      </div>

      <div className="stats">
        <div className="stat accent rise" style={i(1)}>
          <span>W realizacji</span>
          <strong>{active.length}</strong>
        </div>
        <div className="stat rise" style={i(2)}>
          <span>Wszystkie produkty</span>
          <strong>{products.length}</strong>
        </div>
        <div className="stat rise" style={i(3)}>
          <span>Klienci</span>
          <strong>{clientsRes.count ?? 0}</strong>
        </div>
        <div className="stat rise" style={i(4)}>
          <span>Wartość zamówień</span>
          <strong>{money(revenue, "PLN")}</strong>
        </div>
      </div>

      <div className="split">
        <section className="card rise" style={i(5)}>
          <div className="card-head">
            <h2>Najbliższe terminy</h2>
            <Link href="/admin/products" className="muted">
              Wszystkie
            </Link>
          </div>
          {upcoming.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Produkt</th>
                    <th>Status</th>
                    <th>Termin</th>
                  </tr>
                </thead>
                <tbody>
                  {upcoming.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <Link href={`/admin/products/${p.id}`} className="row-link">
                          <div className="strong">{p.name}</div>
                          <div className="sub">{p.category || "Projekt"}</div>
                        </Link>
                      </td>
                      <td>
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="muted">{daysLeftLabel(p.deadline)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty small">Brak zaplanowanych terminów</div>
          )}
        </section>

        <section className="card rise" style={i(6)}>
          <div className="card-head">
            <h2>Otwarte zgłoszenia</h2>
            <Link href="/admin/tickets" className="muted">
              Wszystkie
            </Link>
          </div>
          {tickets.length ? (
            <div className="ticket-list">
              {tickets.map((t) => (
                <Link key={t.id} href={`/admin/tickets/${t.id}`} className="ticket-item">
                  <div>
                    <strong>{t.subject}</strong>
                    <span className="sub">
                      @{t.clients?.username ?? "klient"} · {dateTime(t.updated_at)}
                    </span>
                  </div>
                  <TicketBadge status={t.status} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty small">Wszystko obsłużone</div>
          )}
        </section>
      </div>
    </div>
  );
}
