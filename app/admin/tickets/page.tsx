import Link from "next/link";
import { TicketBadge } from "@/components/badges";
import { requireAdmin } from "@/lib/auth";
import { TICKET_LABEL, TICKET_STATUSES } from "@/lib/constants";
import { db } from "@/lib/db";
import { dateTime } from "@/lib/format";
import type { Ticket, TicketStatus } from "@/lib/types";

export const metadata = { title: "Zgłoszenia" };

export default async function AdminTickets({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status } = await searchParams;
  const filter = TICKET_STATUSES.includes(status as TicketStatus) ? (status as TicketStatus) : null;

  let req = db().from("tickets").select("*, clients(username), products(name)").order("updated_at", { ascending: false });
  if (filter) req = req.eq("status", filter);
  const { data } = await req;
  const tickets = (data ?? []) as (Ticket & { clients: { username: string } | null; products: { name: string } | null })[];

  return (
    <div className="page">
      <div className="page-head rise">
        <div>
          <h1>Zgłoszenia</h1>
          <p>Rozmowy z klientami.</p>
        </div>
      </div>

      <div className="filters rise" style={{ "--i": 1 } as React.CSSProperties}>
        <Link href="/admin/tickets" className={`filter ${!filter ? "active" : ""}`}>
          Wszystkie
        </Link>
        {TICKET_STATUSES.map((s) => (
          <Link key={s} href={`/admin/tickets?status=${s}`} className={`filter ${filter === s ? "active" : ""}`}>
            {TICKET_LABEL[s]}
          </Link>
        ))}
      </div>

      {tickets.length ? (
        <div className="ticket-list">
          {tickets.map((t, i) => (
            <Link key={t.id} href={`/admin/tickets/${t.id}`} className="ticket-item rise" style={{ "--i": i + 2 } as React.CSSProperties}>
              <div>
                <strong>{t.subject}</strong>
                <span className="sub">
                  @{t.clients?.username ?? "klient"}
                  {t.products?.name ? ` · ${t.products.name}` : ""} · {dateTime(t.updated_at)}
                </span>
              </div>
              <TicketBadge status={t.status} />
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty rise" style={{ "--i": 2 } as React.CSSProperties}>
          <strong>Brak zgłoszeń</strong>
          {filter ? "Nic w tej kategorii." : "Klienci jeszcze do Ciebie nie pisali."}
        </div>
      )}
    </div>
  );
}
