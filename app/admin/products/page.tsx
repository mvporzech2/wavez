import Link from "next/link";
import { AdminProducts, type ProductRow } from "@/components/admin-products";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { STATUSES } from "@/lib/constants";
import type { ProductStatus } from "@/lib/types";

export const metadata = { title: "Produkty" };

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const [, { status, q }, { data }] = await Promise.all([
    requireAdmin(),
    searchParams,
    db()
      .from("products")
      .select("id, name, category, status, progress, price, currency, payment_status, deadline, clients(username)")
      .order("updated_at", { ascending: false }),
  ]);
  const filter = STATUSES.includes(status as ProductStatus) ? (status as ProductStatus) : null;
  const products = (data ?? []) as unknown as ProductRow[];

  return (
    <div className="page">
      <div className="page-head rise">
        <div>
          <h1>Produkty</h1>
          <p>Twórz zamówienia, ustawiaj statusy i przypisuj klientów.</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary">
          Nowy produkt
        </Link>
      </div>

      <AdminProducts products={products} initialStatus={filter} initialQuery={(q ?? "").trim().slice(0, 80)} />
    </div>
  );
}
