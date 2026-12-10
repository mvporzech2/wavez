import Link from "next/link";
import { notFound } from "next/navigation";
import { sendAdminMessageAction, setTicketStatusAction } from "@/app/actions/admin";
import { AutoRefresh } from "@/components/auto-refresh";
import { TicketBadge } from "@/components/badges";
import { ChatMessages, Composer } from "@/components/chat";
import { IconArrowLeft } from "@/components/icons";
import { Submit } from "@/components/submit";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { initials } from "@/lib/format";
import { UUID_RE } from "@/lib/validate";
import type { Ticket, TicketMessage } from "@/lib/types";

export const metadata = { title: "Zgłoszenie" };

export default async function AdminTicketPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const { data } = await db()
    .from("tickets")
    .select("*, clients(id, username, display_name), products(id, name)")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const ticket = data as Ticket & {
    clients: { id: string; username: string; display_name: string | null } | null;
    products: { id: string; name: string } | null;
  };

  const { data: msgs } = await db().from("ticket_messages").select("*").eq("ticket_id", id).order("created_at", { ascending: true });
  const messages = (msgs ?? []) as TicketMessage[];
  const clientName = ticket.clients?.display_name || ticket.clients?.username || "Klient";

  return (
    <div className="page">
      <AutoRefresh every={5000} />
      <div>
        <Link href="/admin/tickets" className="back fade">
          <IconArrowLeft /> Zgłoszenia
        </Link>
        <section className="card chat rise">
          <div className="chat-head">
            <div>
              <h2>{ticket.subject}</h2>
              <div className="sub">
                {ticket.clients ? (
                  <Link href={`/admin/clients/${ticket.clients.id}`} className="pink">
                    @{ticket.clients.username}
                  </Link>
                ) : (
                  "Klient"
                )}
                {ticket.products ? (
                  <>
                    {" · "}
                    <Link href={`/admin/products/${ticket.products.id}`}>{ticket.products.name}</Link>
                  </>
                ) : null}
              </div>
            </div>
            <div className="chat-head-actions">
              <TicketBadge status={ticket.status} />
              <form action={setTicketStatusAction}>
                <input type="hidden" name="ticketId" value={ticket.id} />
                {ticket.status === "closed" ? (
                  <Submit className="btn btn-ghost btn-sm" name="status" value="open">
                    Otwórz ponownie
                  </Submit>
                ) : (
                  <Submit className="btn btn-ghost btn-sm" name="status" value="closed">
                    Zamknij
                  </Submit>
                )}
              </form>
            </div>
          </div>
          <ChatMessages messages={messages} viewer="admin" myInitials="WZ" otherInitials={initials(clientName)} />
          {ticket.status === "closed" ? (
            <div className="closed-bar">Zgłoszenie jest zamknięte. Otwórz je ponownie, aby odpowiedzieć.</div>
          ) : (
            <Composer action={sendAdminMessageAction} ticketId={ticket.id} />
          )}
        </section>
      </div>
    </div>
  );
}
