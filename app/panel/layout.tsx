import { Shell } from "@/components/shell";
import { requireClient } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const client = await requireClient();
  const { count } = await db()
    .from("tickets")
    .select("id", { count: "exact", head: true })
    .eq("client_id", client.id)
    .eq("status", "answered");
  const name = client.display_name || client.username;

  return (
    <Shell
      role="Klient"
      user={{ name, avatar: client.avatar_url }}
      nav={[
        { href: "/panel", label: "Moje produkty", icon: "box", exact: true },
        { href: "/panel/tickets", label: "Zgłoszenia", icon: "chat", count: count ?? 0 },
        { href: "/panel/account", label: "Konto", icon: "user" },
      ]}
    >
      {children}
    </Shell>
  );
}
