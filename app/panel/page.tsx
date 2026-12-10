import Link from "next/link";
import { StatusBadge, Progress } from "@/components/badges";
import { IconArrowRight } from "@/components/icons";
import { SpotlightCard } from "@/components/spotlight";
import { requireClient, sessionClientId } from "@/lib/auth";
import { db } from "@/lib/db";
import { daysLeftLabel, money } from "@/lib/format";
import type { Product } from "@/lib/types";

export const metadata = { title: "Moje produkty" };

export default async function PanelHome({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sid = (await sessionClientId()) ?? "00000000-0000-0000-0000-000000000000";
  const [client, sp, { data }] = await Promise.all([
    requireClient(),
    searchParams,
    db().from("products").select("*").eq("client_id", sid).order("created_at", { ascending: false }),
  ]);
  const products = (data ?? []) as Product[];

  const active = products.filter((p) => !["delivered", "cancelled"].includes(p.status)).length;
  const delivered = products.filter((p) => p.status === "delivered").length;
  const upcoming = products
    .filter((p) => p.deadline && !["delivered", "cancelled"].includes(p.status))
    .sort((a, b) => (a.deadline! < b.deadline! ? -1 : 1))[0];

  const name = client.display_name || client.username;

  return (
    <div className="page">
      <div className="page-head rise">
        <div>
          <h1>
            Cześć, <span className="silver">{name}</span>
          </h1>
          <p>Tu znajdziesz wszystko o swoich zamówieniach.</p>
        </div>
        <Link href="/panel/tickets/new" className="btn btn-primary">
          Napisz do nas
        </Link>
      </div>

      {sp.invite === "invalid" ? (
        <div className="alert alert-error" role="alert">
          Link do zamówienia był nieaktywny lub został już wykorzystany. Jeśli to pomyłka, napisz do nas.
        </div>
      ) : null}

      <div className="stats">
        <div className="stat accent rise" style={{ "--i": 1 } as React.CSSProperties}>
          <span>W realizacji</span>
          <strong>{active}</strong>
        </div>
        <div className="stat rise" style={{ "--i": 2 } as React.CSSProperties}>
          <span>Dostarczone</span>
          <strong>{delivered}</strong>
        </div>
        <div className="stat rise" style={{ "--i": 3 } as React.CSSProperties}>
          <span>Najbliższy termin</span>
          <strong style={{ fontSize: 18, marginTop: 14 }}>{upcoming ? daysLeftLabel(upcoming.deadline) : "Brak"}</strong>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="empty rise" style={{ "--i": 4 } as React.CSSProperties}>
          <strong>Nie masz jeszcze żadnych produktów</strong>
          Gdy przypiszemy do Ciebie zamówienie, pojawi się tutaj.
        </div>
      ) : (
        <div className="grid-products">
          {products.map((p, i) => (
            <Link key={p.id} href={`/panel/products/${p.id}`} className="rise" style={{ "--i": i + 4 } as React.CSSProperties}>
              <SpotlightCard className="product-card">
                <div className="product-card-top">
                  <div>
                    <h3>{p.name}</h3>
                    <div className="cat">{p.category || "Projekt"}</div>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
                <Progress value={p.progress} />
                {p.languages.length ? (
                  <div className="chips">
                    {p.languages.slice(0, 4).map((l) => (
                      <span key={l} className="chip lang">
                        {l}
                      </span>
                    ))}
                    {p.languages.length > 4 ? <span className="chip">+{p.languages.length - 4}</span> : null}
                  </div>
                ) : null}
                <div className="product-card-foot">
                  <span>
                    {money(p.price, p.currency)} · {p.status === "delivered" ? "Dostarczony" : daysLeftLabel(p.deadline)}
                  </span>
                  <span className="go">
                    Szczegóły <IconArrowRight />
                  </span>
                </div>
              </SpotlightCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
