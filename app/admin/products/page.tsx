import Link from "next/link";
import { StatusBadge, PaymentBadge } from "@/components/badges";
import { IconSearch } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { STATUSES, STATUS_LABEL } from "@/lib/constants";
import { daysLeftLabel, money } from "@/lib/format";
import type { Product, ProductStatus } from "@/lib/types";

export const metadata = { title: "Produkty" };

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdmin();
  const { status, q } = await searchParams;
  const filter = STATUSES.includes(status as ProductStatus) ? (status as ProductStatus) : null;
  const query = (q ?? "").trim().slice(0, 80);

  let req = db().from("products").select("*, clients(username)").order("updated_at", { ascending: false });
  if (filter) req = req.eq("status", filter);
  if (query) req = req.ilike("name", `%${query.replace(/[%_\\]/g, (m) => `\\${m}`)}%`);
  const { data } = await req;
  const products = (data ?? []) as (Product & { clients: { username: string } | null })[];

  const href = (s: string | null) => {
    const p = new URLSearchParams();
    if (s) p.set("status", s);
    if (query) p.set("q", query);
    const str = p.toString();
    return `/admin/products${str ? `?${str}` : ""}`;
  };

  return (
    <div className="page">
      <div className="page-head rise">
        <div>
          <h1>Produkty</h1>
          <p>Twórz zamówienia, ustawiaj statusy i przypisuj klientów.</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary">
          Nowy produkt
        </Link>
      </div>

      <div className="between rise" style={{ "--i": 1, flexWrap: "wrap" } as React.CSSProperties}>
        <div className="filters">
          <Link href={href(null)} className={`filter ${!filter ? "active" : ""}`}>
            Wszystkie
          </Link>
          {STATUSES.map((s) => (
            <Link key={s} href={href(s)} className={`filter ${filter === s ? "active" : ""}`}>
              {STATUS_LABEL[s]}
            </Link>
          ))}
        </div>
        <form className="search" action="/admin/products">
          {filter ? <input type="hidden" name="status" value={filter} /> : null}
          <IconSearch />
          <input name="q" className="input" placeholder="Szukaj produktu" defaultValue={query} aria-label="Szukaj produktu" />
        </form>
      </div>

      <section className="card rise" style={{ "--i": 2 } as React.CSSProperties}>
        {products.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Produkt</th>
                  <th>Klient</th>
                  <th>Status</th>
                  <th>Postęp</th>
                  <th>Cena</th>
                  <th>Płatność</th>
                  <th>Termin</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/admin/products/${p.id}`} className="row-link">
                        <div className="strong">{p.name}</div>
                        <div className="sub">{p.category || "Projekt"}</div>
                      </Link>
                    </td>
                    <td>{p.clients ? `@${p.clients.username}` : <span className="dim">Oczekuje na klienta</span>}</td>
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                    <td style={{ minWidth: 110 }}>
                      <div className="bar">
                        <span style={{ width: `${p.progress}%` }} />
                      </div>
                    </td>
                    <td>{money(p.price, p.currency)}</td>
                    <td>
                      <PaymentBadge status={p.payment_status} />
                    </td>
                    <td className="muted">{p.status === "delivered" ? "Dostarczony" : daysLeftLabel(p.deadline)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            <strong>Brak produktów</strong>
            {filter || query ? "Zmień filtry, aby zobaczyć więcej." : "Utwórz pierwszy produkt dla klienta."}
          </div>
        )}
      </section>
    </div>
  );
}
