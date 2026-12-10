import { Shell } from "@/components/shell";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const { count } = await db().from("tickets").select("id", { count: "exact", head: true }).eq("status", "open");

  return (
    <Shell
      role="Administrator"
      suffix="Admin"
      user={{ name: admin.name, avatar: admin.avatar }}
      nav={[
        { href: "/admin", label: "Przegląd", icon: "grid", exact: true },
        { href: "/admin/products", label: "Produkty", icon: "box" },
        { href: "/admin/clients", label: "Klienci", icon: "users" },
        { href: "/admin/tickets", label: "Zgłoszenia", icon: "chat", count: count ?? 0 },
      ]}
    >
      {children}
    </Shell>
  );
}
