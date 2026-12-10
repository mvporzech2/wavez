import Link from "next/link";
import { IconArrowLeft } from "@/components/icons";
import { ProductForm } from "@/components/product-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ClientOption } from "@/components/client-picker";

export const metadata = { title: "Nowy produkt" };

export default async function NewProductPage({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  await requireAdmin();
  const { client } = await searchParams;
  const { data } = await db().from("clients").select("id, username, display_name").order("username");
  const clients = (data ?? []) as ClientOption[];
  const initialId = clients.some((c) => c.id === client) ? client! : null;

  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <div>
        <Link href="/admin/products" className="back fade">
          <IconArrowLeft /> Produkty
        </Link>
        <div className="page-head rise">
          <div>
            <h1>Nowy produkt</h1>
            <p>Uzupełnij szczegóły zamówienia. Wszystko możesz zmienić później.</p>
          </div>
        </div>
      </div>
      <ProductForm clients={clients} initialClientId={initialId} />
    </div>
  );
}
