import Link from "next/link";
import { IconArrowLeft } from "@/components/icons";
import { NewTicketForm } from "@/components/new-ticket-form";
import { requireClient } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Nowe zgłoszenie" };

export default async function NewTicketPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const client = await requireClient();
  const { product } = await searchParams;
  const { data } = await db().from("products").select("id, name").eq("client_id", client.id).order("created_at", { ascending: false });
  const products = (data ?? []) as { id: string; name: string }[];
  const preselect = products.some((p) => p.id === product) ? product : undefined;

  return (
    <div className="page" style={{ maxWidth: 720 }}>
      <div>
        <Link href="/panel/tickets" className="back fade">
          <IconArrowLeft /> Zgłoszenia
        </Link>
        <div className="page-head rise">
          <div>
            <h1>Nowe zgłoszenie</h1>
            <p>Opisz sprawę, a nasz zespół odpowie w tym wątku.</p>
          </div>
        </div>
      </div>
      <section className="card rise" style={{ "--i": 1 } as React.CSSProperties}>
        <NewTicketForm products={products} preselect={preselect} />
      </section>
    </div>
  );
}
