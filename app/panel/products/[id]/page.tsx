import Link from "next/link";
import { notFound } from "next/navigation";
import { addNoteAction } from "@/app/actions/client";
import { IconArrowLeft } from "@/components/icons";
import { NoteForm } from "@/components/note-form";
import { NotesThread } from "@/components/notes-thread";
import { ProductAside, ProductHero, ProductStack, ProductTimeline } from "@/components/product-view";
import { requireClient } from "@/lib/auth";
import { db } from "@/lib/db";
import { UUID_RE } from "@/lib/validate";
import type { Note, Product, ProductUpdate } from "@/lib/types";

export const metadata = { title: "Produkt" };

export default async function ClientProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await requireClient();
  if (!UUID_RE.test(id)) notFound();

  const { data } = await db().from("products").select("*").eq("id", id).eq("client_id", client.id).maybeSingle();
  if (!data) notFound();
  const product = data as Product;

  const [notesRes, updatesRes] = await Promise.all([
    db().from("product_notes").select("*").eq("product_id", id).order("created_at", { ascending: true }),
    db().from("product_updates").select("*").eq("product_id", id).order("created_at", { ascending: false }),
  ]);
  const notes = (notesRes.data ?? []) as Note[];
  const updates = (updatesRes.data ?? []) as ProductUpdate[];
  const delivered = product.status === "delivered";

  return (
    <div className="page">
      <div>
        <Link href="/panel" className="back fade">
          <IconArrowLeft /> Moje produkty
        </Link>
        <ProductHero product={product} />
      </div>

      <div className={delivered ? "stack" : "detail detail-flip"}>
        {delivered ? null : (
          <div className="stack">
            <section className="card rise" style={{ "--i": 2 } as React.CSSProperties}>
              <div className="card-head">
                <h2>Uwagi do projektu</h2>
                <Link href={`/panel/tickets/new?product=${product.id}`} className="btn btn-ghost btn-sm">
                  Otwórz zgłoszenie
                </Link>
              </div>
              <NotesThread notes={notes} viewer="client" />
              <NoteForm action={addNoteAction} productId={product.id} placeholder="Napisz uwagę, sugestię lub poprawkę" button="Dodaj uwagę" />
            </section>
          </div>
        )}
        <div className="stack">
          <ProductStack product={product} />
          <ProductAside product={product} />
          <ProductTimeline updates={updates} />
        </div>
      </div>
    </div>
  );
}
