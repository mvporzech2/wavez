import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProductAction, deleteUpdateAction, setStatusAction } from "@/app/actions/admin";
import { IconArrowLeft, IconTrash } from "@/components/icons";
import { InviteBox } from "@/components/invite-box";
import { NotesThread } from "@/components/notes-thread";
import { ProductForm } from "@/components/product-form";
import { ProductHero, ProductTimeline } from "@/components/product-view";
import { Submit } from "@/components/submit";
import { UpdateForm } from "@/components/update-form";
import { requireAdmin } from "@/lib/auth";
import { STATUSES, STATUS_LABEL } from "@/lib/constants";
import { db } from "@/lib/db";
import { dateTime, initials } from "@/lib/format";
import { UUID_RE } from "@/lib/validate";
import type { ClientOption } from "@/components/client-picker";
import type { Note, Product, ProductUpdate } from "@/lib/types";

export const metadata = { title: "Edycja produktu" };

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

export default async function AdminProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const [productRes, clientsRes, notesRes, updatesRes, inviteRes] = await Promise.all([
    db().from("products").select("*").eq("id", id).maybeSingle(),
    db().from("clients").select("id, username, display_name").order("username"),
    db().from("product_notes").select("*").eq("product_id", id).order("created_at", { ascending: true }),
    db().from("product_updates").select("*").eq("product_id", id).order("created_at", { ascending: false }),
    db()
      .from("invites")
      .select("expires_at")
      .eq("product_id", id)
      .is("used_at", null)
      .eq("revoked", false)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  if (!productRes.data) notFound();
  const product = productRes.data as Product;
  const clients = (clientsRes.data ?? []) as ClientOption[];
  const notes = (notesRes.data ?? []) as Note[];
  const updates = (updatesRes.data ?? []) as ProductUpdate[];
  const owner = clients.find((c) => c.id === product.client_id) ?? null;
  const clientNotes = notes.filter((n) => !n.parent_id && n.author === "client").length;

  return (
    <div className="page">
      <div>
        <Link href="/admin/products" className="back fade">
          <IconArrowLeft /> Produkty
        </Link>
        <ProductHero
          product={product}
          meta={<>Utworzono {dateTime(product.created_at)} · ostatnia zmiana {dateTime(product.updated_at)}</>}
        />
      </div>

      <div className="detail detail-flip">
        <div className="stack">
          <section className="card rise" style={i(1)}>
            <div className="card-head">
              <h2>Uwagi klienta</h2>
              <span className="muted">{clientNotes}</span>
            </div>
            <NotesThread notes={notes} viewer="admin" allowReply />
          </section>
        </div>

        <div className="stack">
          {owner ? (
            <section className="card rise" style={i(1)}>
              <div className="card-head">
                <h2>Klient</h2>
              </div>
              <Link href={`/admin/clients/${owner.id}`} className="member">
                <span className="avatar">{initials(owner.display_name || owner.username)}</span>
                <div>
                  <strong>{owner.display_name || owner.username}</strong>
                  <span>@{owner.username}</span>
                </div>
              </Link>
            </section>
          ) : (
            <InviteBox productId={product.id} active={inviteRes.data ?? null} />
          )}

          <section className="card rise" style={i(2)}>
            <div className="card-head">
              <h2>Szybka zmiana statusu</h2>
            </div>
            <form action={setStatusAction} className="status-quick">
              <input type="hidden" name="id" value={product.id} />
              {STATUSES.map((s) => (
                <button key={s} type="submit" name="status" value={s} className={product.status === s ? "on" : ""} aria-pressed={product.status === s}>
                  {STATUS_LABEL[s]}
                </button>
              ))}
            </form>
          </section>

          <ProductForm key={`${product.status}-${product.client_id ?? "none"}`} product={product} clients={clients} />

          <section className="card rise" style={i(3)}>
            <div className="card-head">
              <h2>Nowy wpis w historii</h2>
            </div>
            <UpdateForm productId={product.id} />
          </section>

          <ProductTimeline updates={updates}>
            {(u) => (
              <form action={deleteUpdateAction}>
                <input type="hidden" name="id" value={u.id} />
                <input type="hidden" name="productId" value={product.id} />
                <Submit className="icon-btn" confirm="Usunąć ten wpis?">
                  <IconTrash />
                  <span className="sr-only">Usuń wpis</span>
                </Submit>
              </form>
            )}
          </ProductTimeline>

          <section className="card rise" style={i(5)}>
            <div className="card-head">
              <h2>Strefa niebezpieczna</h2>
            </div>
            <form action={deleteProductAction}>
              <input type="hidden" name="id" value={product.id} />
              <Submit className="btn btn-danger btn-block" confirm="Usunąć produkt wraz z uwagami, historią i linkami? Tego nie da się cofnąć.">
                <IconTrash /> Usuń produkt
              </Submit>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
