import { Avatar } from "@/components/avatar";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { date } from "@/lib/format";
import type { Client } from "@/lib/types";

export const metadata = { title: "Klienci" };

export default async function AdminClients() {
  await requireAdmin();
  const [clientsRes, productsRes] = await Promise.all([
    db().from("clients").select("id, username, display_name, email, avatar_url, discord_id, google_id, session_version, created_at").order("created_at", { ascending: false }),
    db().from("products").select("client_id, status").not("client_id", "is", null),
  ]);
  const clients = (clientsRes.data ?? []) as Client[];
  const counts = new Map<string, { all: number; active: number }>();
  for (const p of (productsRes.data ?? []) as { client_id: string; status: string }[]) {
    const c = counts.get(p.client_id) ?? { all: 0, active: 0 };
    c.all += 1;
    if (!["delivered", "cancelled"].includes(p.status)) c.active += 1;
    counts.set(p.client_id, c);
  }

  return (
    <div className="page">
      <div className="page-head rise">
        <div>
          <h1>Klienci</h1>
          <p>Klienci logujący się przez Discord lub Google.</p>
        </div>
      </div>

      <section className="card rise" style={{ "--i": 1 } as React.CSSProperties}>
        {clients.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Klient</th>
                  <th>E-mail</th>
                  <th>Produkty</th>
                  <th>W realizacji</th>
                  <th>Dołączył</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => {
                  const n = counts.get(c.id) ?? { all: 0, active: 0 };
                  return (
                    <tr key={c.id}>
                      <td>
                        <Link href={`/admin/clients/${c.id}`} className="row-link member">
                          <Avatar name={c.display_name || c.username} src={c.avatar_url} />
                          <div>
                            <strong className="strong">{c.display_name || c.username}</strong>
                            <span>@{c.username}</span>
                          </div>
                        </Link>
                      </td>
                      <td className="muted">{c.email || "Brak"}</td>
                      <td>{n.all}</td>
                      <td>{n.active}</td>
                      <td className="muted">{date(c.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            <strong>Brak klientów</strong>
            Klient pojawi się tu po pierwszym logowaniu. Możesz też utworzyć produkt i wysłać mu link do zamówienia.
          </div>
        )}
      </section>
    </div>
  );
}
