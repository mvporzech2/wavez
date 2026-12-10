import Link from "next/link";
import { notFound } from "next/navigation";
import { closeTicketAction, sendClientMessageAction } from "@/app/actions/client";
import { AutoRefresh } from "@/components/auto-refresh";
import { TicketBadge } from "@/components/badges";
import { ChatMessages, Composer } from "@/components/chat";
import { IconArrowLeft } from "@/components/icons";
import { Submit } from "@/components/submit";
import { requireClient, sessionClientId } from "@/lib/auth";
import { db } from "@/lib/db";
import { initials } from "@/lib/format";
import { UUID_RE } from "@/lib/validate";
import type { Ticket, TicketMessage } from "@/lib/types";

export const metadata = { title: "Zgłoszenie" };

export default async function ClientTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const sid = (await sessionClientId()) ?? "00000000-0000-0000-0000-000000000000";

  const [client, { data }, { data: msgs }] = await Promise.all([
    requireClient(),
    db().from("tickets").select("*, products(id, name)").eq("id", id).eq("client_id", sid).maybeSingle(),
    db().from("ticket_messages").select("*").eq("ticket_id", id).order("created_at", { ascending: true }),
  ]);
  if (!data) notFound();
  const ticket = data as Ticket & { products: { id: string; name: string } | null };

  const messages = (msgs ?? []) as TicketMessage[];
  const name = client.display_name || client.username;

  return (
    <div className="page">
      <AutoRefresh every={5000} />
      <div>
        <Link href="/panel/tickets" className="back fade">
          <IconArrowLeft /> Zgłoszenia
        </Link>
        <section className="card chat rise">
          <div className="chat-head">
            <div>
              <h2>{ticket.subject}</h2>
              <div className="sub">
                {ticket.products ? (
                  <Link href={`/panel/products/${ticket.products.id}`} className="pink">
                    {ticket.products.name}
                  </Link>
                ) : (
                  "Sprawa ogólna"
                )}
              </div>
            </div>
            <div className="chat-head-actions">
              <TicketBadge status={ticket.status} />
              {ticket.status !== "closed" ? (
                <form action={closeTicketAction}>
                  <input type="hidden" name="ticketId" value={ticket.id} />
                  <Submit className="btn btn-ghost btn-sm" confirm="Zamknąć to zgłoszenie?">
                    Zamknij
                  </Submit>
                </form>
              ) : null}
            </div>
          </div>
          <ChatMessages messages={messages} viewer="client" myInitials={initials(name)} otherInitials="WZ" />
          {ticket.status === "closed" ? (
            <div className="closed-bar">To zgłoszenie jest zamknięte. Jeśli potrzebujesz pomocy, utwórz nowe.</div>
          ) : (
            <Composer action={sendClientMessageAction} ticketId={ticket.id} />
          )}
        </section>
      </div>
    </div>
  );
}
