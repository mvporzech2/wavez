"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { StatusBadge, PaymentBadge } from "./badges";
import { IconSearch } from "./icons";
import { STATUSES, STATUS_LABEL } from "@/lib/constants";
import { daysLeftLabel, money } from "@/lib/format";
import type { Currency, PaymentStatus, ProductStatus } from "@/lib/types";

export type ProductRow = {
  id: string;
  name: string;
  category: string | null;
  status: ProductStatus;
  progress: number;
  price: number | null;
  currency: Currency;
  payment_status: PaymentStatus;
  deadline: string | null;
  clients: { username: string } | null;
};

function syncUrl(status: ProductStatus | null, q: string) {
  const p = new URLSearchParams();
  if (status) p.set("status", status);
  if (q) p.set("q", q);
  const str = p.toString();
  window.history.replaceState(null, "", `/admin/products${str ? `?${str}` : ""}`);
}

/** Lista produktów z filtrowaniem po stronie przeglądarki — zmiana filtra jest natychmiastowa, bez zapytania do serwera. */
export function AdminProducts({ products, initialStatus, initialQuery }: { products: ProductRow[]; initialStatus: ProductStatus | null; initialQuery: string }) {
  const [status, setStatus] = useState<ProductStatus | null>(initialStatus);
  const [query, setQuery] = useState(initialQuery);
  const deferredQuery = useDeferredValue(query);

  const counts = useMemo(() => {
    const c = new Map<ProductStatus, number>();
    for (const p of products) c.set(p.status, (c.get(p.status) ?? 0) + 1);
    return c;
  }, [products]);

  const visible = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return products.filter(
      (p) =>
        (!status || p.status === status) &&
        (!q || p.name.toLowerCase().includes(q) || (p.category ?? "").toLowerCase().includes(q) || (p.clients?.username ?? "").includes(q)),
    );
  }, [products, status, deferredQuery]);

  const pick = (s: ProductStatus | null) => {
    setStatus(s);
    syncUrl(s, query.trim());
  };

  return (
    <>
      <div className="between rise" style={{ "--i": 1, flexWrap: "wrap" } as React.CSSProperties}>
        <div className="filters" role="tablist" aria-label="Filtr statusu">
          <button type="button" role="tab" aria-selected={!status} className={`filter ${!status ? "active" : ""}`} onClick={() => pick(null)}>
            Wszystkie <span className="filter-count">{products.length}</span>
          </button>
          {STATUSES.map((s) => (
            <button key={s} type="button" role="tab" aria-selected={status === s} className={`filter ${status === s ? "active" : ""}`} onClick={() => pick(s)}>
              {STATUS_LABEL[s]}
              {counts.get(s) ? <span className="filter-count">{counts.get(s)}</span> : null}
            </button>
          ))}
        </div>
        <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
          <IconSearch />
          <input
            name="q"
            className="input"
            placeholder="Szukaj produktu lub klienta"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              syncUrl(status, e.target.value.trim());
            }}
            aria-label="Szukaj produktu"
          />
        </form>
      </div>

      <section className="card rise" style={{ "--i": 2 } as React.CSSProperties}>
        {visible.length ? (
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
                {visible.map((p) => (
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
                        <span style={{ width: `${p.progress}%`, animation: "none" }} />
                      </div>
                    </td>
                    <td>{money(p.price, p.currency)}</td>
                    <td>
                      <PaymentBadge status={p.payment_status} />
                    </td>
                    <td className="muted" suppressHydrationWarning>
                      {p.status === "delivered" ? "Dostarczony" : daysLeftLabel(p.deadline)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            <strong>Brak produktów</strong>
            {status || query ? "Zmień filtry, aby zobaczyć więcej." : "Utwórz pierwszy produkt dla klienta."}
          </div>
        )}
      </section>
    </>
  );
}
