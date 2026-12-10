import Link from "next/link";
import { TicketBadge } from "@/components/badges";
import { requireClient, sessionClientId } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime } from "@/lib/format";
import type { Ticket } from "@/lib/types";

export const metadata = { title: "Zgłoszenia" };

export default async function ClientTickets() {
  const sid = (await sessionClientId()) ?? "00000000-0000-0000-0000-000000000000";
  const [, { data }] = await Promise.all([
    requireClient(),
    db().from("tickets").select("*, products(name)").eq("client_id", sid).order("updated_at", { ascending: false }),
  ]);
  const tickets = (data ?? []) as (Ticket & { products: { name: string } | null })[];

  return (
    <div className="page">
      <div className="page-head rise">
        <div>
          <h1>Zgłoszenia</h1>
          <p>Rozmawiaj z naszym zespołem o swoich projektach.</p>
        </div>
        <Link href="/panel/tickets/new" className="btn btn-primary">
          Nowe zgłoszenie
        </Link>
      </div>

      {tickets.length === 0 ? (
        <div className="empty rise" style={{ "--i": 1 } as React.CSSProperties}>
          <strong>Brak zgłoszeń</strong>
          Masz pytanie albo coś nie działa? Utwórz zgłoszenie, a odpiszemy najszybciej jak się da.
        </div>
      ) : (
        <div className="ticket-list">
          {tickets.map((t, i) => (
            <Link key={t.id} href={`/panel/tickets/${t.id}`} className="ticket-item rise" style={{ "--i": i + 1 } as React.CSSProperties}>
              <div>
                <strong>{t.subject}</strong>
                <span className="sub">
                  {t.products?.name ? `${t.products.name} · ` : ""}
                  {dateTime(t.updated_at)}
                </span>
              </div>
              <TicketBadge status={t.status} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
