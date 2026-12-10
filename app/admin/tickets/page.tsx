import { AdminTickets, type TicketRow } from "@/components/admin-tickets";
import { requireAdmin } from "@/lib/auth";
import { TICKET_STATUSES } from "@/lib/constants";
import { db } from "@/lib/db";
import type { TicketStatus } from "@/lib/types";

export const metadata = { title: "Zgłoszenia" };

export default async function AdminTicketsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const [, { status }, { data }] = await Promise.all([
    requireAdmin(),
    searchParams,
    db().from("tickets").select("*, clients(username), products(name)").order("updated_at", { ascending: false }),
  ]);
  const filter = TICKET_STATUSES.includes(status as TicketStatus) ? (status as TicketStatus) : null;

  return (
    <div className="page">
      <div className="page-head rise">
        <div>
          <h1>Zgłoszenia</h1>
          <p>Rozmowy z klientami.</p>
        </div>
      </div>
      <AdminTickets tickets={(data ?? []) as TicketRow[]} initialStatus={filter} />
    </div>
  );
}
