"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { TicketBadge } from "./badges";
import { TICKET_LABEL, TICKET_STATUSES } from "@/lib/constants";
import { dateTime } from "@/lib/format";
import type { Ticket, TicketStatus } from "@/lib/types";

export type TicketRow = Ticket & { clients: { username: string } | null; products: { name: string } | null };

/** Lista zgłoszeń z natychmiastowym filtrowaniem w przeglądarce. */
export function AdminTickets({ tickets, initialStatus }: { tickets: TicketRow[]; initialStatus: TicketStatus | null }) {
  const [status, setStatus] = useState<TicketStatus | null>(initialStatus);

  const counts = useMemo(() => {
    const c = new Map<TicketStatus, number>();
    for (const t of tickets) c.set(t.status, (c.get(t.status) ?? 0) + 1);
    return c;
  }, [tickets]);

  const visible = useMemo(() => (status ? tickets.filter((t) => t.status === status) : tickets), [tickets, status]);

  const pick = (s: TicketStatus | null) => {
    setStatus(s);
    window.history.replaceState(null, "", s ? `/admin/tickets?status=${s}` : "/admin/tickets");
  };

  return (
    <>
      <div className="filters rise" role="tablist" aria-label="Filtr statusu" style={{ "--i": 1 } as React.CSSProperties}>
        <button type="button" role="tab" aria-selected={!status} className={`filter ${!status ? "active" : ""}`} onClick={() => pick(null)}>
          Wszystkie <span className="filter-count">{tickets.length}</span>
        </button>
        {TICKET_STATUSES.map((s) => (
          <button key={s} type="button" role="tab" aria-selected={status === s} className={`filter ${status === s ? "active" : ""}`} onClick={() => pick(s)}>
            {TICKET_LABEL[s]}
            {counts.get(s) ? <span className="filter-count">{counts.get(s)}</span> : null}
          </button>
        ))}
      </div>

      {visible.length ? (
        <div className="ticket-list">
          {visible.map((t) => (
            <Link key={t.id} href={`/admin/tickets/${t.id}`} className="ticket-item">
              <div>
                <strong>{t.subject}</strong>
                <span className="sub" suppressHydrationWarning>
                  @{t.clients?.username ?? "klient"}
                  {t.products?.name ? ` · ${t.products.name}` : ""} · {dateTime(t.updated_at)}
                </span>
              </div>
              <TicketBadge status={t.status} />
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty">
          <strong>Brak zgłoszeń</strong>
          {status ? "Nic w tej kategorii." : "Klienci jeszcze do Ciebie nie pisali."}
        </div>
      )}
    </>
  );
}
