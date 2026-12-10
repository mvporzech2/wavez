"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { CURRENCIES, PAYMENTS, PRIORITIES, STATUSES, STATUS_LABEL, TICKET_STATUSES } from "@/lib/constants";
import {
  UUID_RE,
  dateValue,
  list,
  number,
  oneOf,
  optionalText,
  text,
  url,
} from "@/lib/validate";
import type { FormState, ProductStatus, TeamMember } from "@/lib/types";

export type InviteState = { error?: string; link?: string; expires?: string } | undefined;

function readTeam(form: FormData): TeamMember[] {
  const names = form.getAll("team_name");
  const roles = form.getAll("team_role");
  const team: TeamMember[] = [];
  names.forEach((name, i) => {
    const n = typeof name === "string" ? name.trim().slice(0, 80) : "";
    const r = typeof roles[i] === "string" ? (roles[i] as string).trim().slice(0, 80) : "";
    if (n) team.push({ name: n, role: r });
  });
  return team.slice(0, 20);
}

async function resolveClient(form: FormData): Promise<{ id: string | null } | { error: string }> {
  const mode = text(form, "clientMode", 16);
  if (mode !== "existing") return { id: null };
  const clientId = text(form, "clientId", 64);
  if (!UUID_RE.test(clientId)) return { error: "Wybierz klienta z listy" };
  const { data } = await db().from("clients").select("id").eq("id", clientId).maybeSingle();
  if (!data) return { error: "Wybrany klient nie istnieje" };
  return { id: data.id };
}

function readProduct(form: FormData) {
  const status = oneOf(text(form, "status", 32), STATUSES, "pending");
  const progressRaw = Number(text(form, "progress", 4));
  const progress = Number.isFinite(progressRaw) ? Math.max(0, Math.min(100, Math.round(progressRaw))) : 0;
  return {
    name: text(form, "name", 120),
    category: optionalText(form, "category", 80),
    description: optionalText(form, "description", 6000),
    status,
    progress: status === "delivered" ? 100 : progress,
    priority: oneOf(text(form, "priority", 16), PRIORITIES, "normal"),
    languages: list(form, "languages", 20, 40),
    technologies: list(form, "technologies", 30, 40),
    team: readTeam(form),
    price: number(form, "price"),
    deposit: number(form, "deposit"),
    currency: oneOf(text(form, "currency", 3), CURRENCIES, "PLN"),
    payment_status: oneOf(text(form, "payment_status", 16), PAYMENTS, "unpaid"),
    start_date: dateValue(form, "start_date"),
    deadline: dateValue(form, "deadline"),
    delivered_at: dateValue(form, "delivered_at"),
    repo_url: url(form, "repo_url"),
    preview_url: url(form, "preview_url"),
    download_url: url(form, "download_url"),
  };
}

export async function createProductAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const values = readProduct(form);
  if (!values.name) return { error: "Podaj nazwę produktu" };
  const client = await resolveClient(form);
  if ("error" in client) return { error: client.error };

  const payload: Record<string, unknown> = { ...values, client_id: client.id };
  let result = await db().from("products").insert(payload).select("id").single();
  if (result.error?.code === "42703") {
    delete payload.download_url;
    result = await db().from("products").insert(payload).select("id").single();
  }
  if (result.error || !result.data) return { error: "Nie udało się utworzyć produktu" };
  const data = result.data;

  await db().from("product_updates").insert({ product_id: data.id, title: "Zamówienie przyjęte", body: null });
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  redirect(`/admin/products/${data.id}`);
}

export async function updateProductAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id", 64);
  if (!UUID_RE.test(id)) return { error: "Nieprawidłowy produkt" };
  const values = readProduct(form);
  if (!values.name) return { error: "Podaj nazwę produktu" };
  const client = await resolveClient(form);
  if ("error" in client) return { error: client.error };

  const { data: before } = await db().from("products").select("*").eq("id", id).maybeSingle();
  if (!before) return { error: "Nie znaleziono produktu" };

  const payload: Record<string, unknown> = {
    ...values,
    download_url: values.status === "delivered" ? values.download_url : (before.download_url ?? null),
    client_id: client.id,
    updated_at: new Date().toISOString(),
  };
  let result = await db().from("products").update(payload).eq("id", id);
  let degraded = false;
  if (result.error?.code === "42703") {
    degraded = true;
    delete payload.download_url;
    result = await db().from("products").update(payload).eq("id", id);
  }
  if (result.error) return { error: "Nie udało się zapisać zmian" };

  if (before.status !== values.status) {
    await db()
      .from("product_updates")
      .insert({ product_id: id, title: `Status: ${STATUS_LABEL[values.status]}`, body: null });
  }

  revalidatePath(`/admin/products/${id}`);
  revalidatePath(`/panel/products/${id}`);
  revalidatePath("/admin/products");
  return degraded ? { ok: "Zmiany zapisane, ale baza wymaga pliku supabase/upgrade-delivered.sql" } : { ok: "Zmiany zapisane" };
}

export async function setStatusAction(form: FormData) {
  await requireAdmin();
  const id = text(form, "id", 64);
  if (!UUID_RE.test(id)) return;
  const status = oneOf(text(form, "status", 32), STATUSES, "pending") as ProductStatus;
  const patch: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
  if (status === "delivered") {
    patch.progress = 100;
    patch.delivered_at = new Date().toISOString().slice(0, 10);
  }
  const { error } = await db().from("products").update(patch).eq("id", id);
  if (error) return;
  await db().from("product_updates").insert({ product_id: id, title: `Status: ${STATUS_LABEL[status]}`, body: null });
  revalidatePath(`/admin/products/${id}`);
  revalidatePath(`/panel/products/${id}`);
  revalidatePath("/admin/products");
}

export async function deleteProductAction(form: FormData) {
  await requireAdmin();
  const id = text(form, "id", 64);
  if (!UUID_RE.test(id)) return;
  await db().from("products").delete().eq("id", id);
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function createInviteAction(_: InviteState, form: FormData): Promise<InviteState> {
  await requireAdmin();
  const productId = text(form, "productId", 64);
  if (!UUID_RE.test(productId)) return { error: "Nieprawidłowy produkt" };
  const daysRaw = Number(text(form, "days", 3));
  const days = Number.isFinite(daysRaw) ? Math.max(1, Math.min(30, Math.round(daysRaw))) : 7;

  const { data: product } = await db().from("products").select("id, client_id").eq("id", productId).maybeSingle();
  if (!product) return { error: "Nie znaleziono produktu" };
  if (product.client_id) return { error: "Ten produkt ma już przypisanego klienta" };

  await db().from("invites").update({ revoked: true }).eq("product_id", productId).is("used_at", null);

  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expires = new Date(Date.now() + days * 86400000).toISOString();

  const { error } = await db().from("invites").insert({ product_id: productId, token_hash: tokenHash, expires_at: expires });
  if (error) return { error: "Nie udało się wygenerować linku" };

  const base = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  revalidatePath(`/admin/products/${productId}`);
  return { link: `${base}/invite/${token}`, expires };
}

export async function revokeInviteAction(form: FormData) {
  await requireAdmin();
  const productId = text(form, "productId", 64);
  if (!UUID_RE.test(productId)) return;
  await db().from("invites").update({ revoked: true }).eq("product_id", productId).is("used_at", null);
  revalidatePath(`/admin/products/${productId}`);
}

export async function addUpdateAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const productId = text(form, "productId", 64);
  const title = text(form, "title", 160);
  const body = optionalText(form, "body", 4000);
  if (!UUID_RE.test(productId)) return { error: "Nieprawidłowy produkt" };
  if (!title) return { error: "Podaj tytuł aktualizacji" };
  const { error } = await db().from("product_updates").insert({ product_id: productId, title, body });
  if (error) return { error: "Nie udało się dodać aktualizacji" };
  await db().from("products").update({ updated_at: new Date().toISOString() }).eq("id", productId);
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath(`/panel/products/${productId}`);
  return { ok: "Aktualizacja dodana" };
}

export async function deleteUpdateAction(form: FormData) {
  await requireAdmin();
  const id = text(form, "id", 64);
  const productId = text(form, "productId", 64);
  if (!UUID_RE.test(id) || !UUID_RE.test(productId)) return;
  await db().from("product_updates").delete().eq("id", id).eq("product_id", productId);
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath(`/panel/products/${productId}`);
}

export async function replyNoteAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const productId = text(form, "productId", 64);
  const noteId = text(form, "noteId", 64);
  const body = text(form, "body", 4000);
  if (!UUID_RE.test(productId) || !UUID_RE.test(noteId)) return { error: "Nieprawidłowa uwaga" };
  if (!body) return { error: "Odpowiedź nie może być pusta" };
  const { data: parent, error: parentError } = await db()
    .from("product_notes")
    .select("id, author, parent_id")
    .eq("id", noteId)
    .eq("product_id", productId)
    .maybeSingle();
  if (parentError?.code === "42703") return { error: "Baza danych wymaga pliku supabase/upgrade-notes-reply.sql" };
  if (!parent || parent.author !== "client" || parent.parent_id) return { error: "Można odpowiadać tylko na uwagi klienta" };
  const { error } = await db()
    .from("product_notes")
    .insert({ product_id: productId, parent_id: noteId, author: "admin", body });
  if (error?.code === "42703") return { error: "Baza danych wymaga pliku supabase/upgrade-notes-reply.sql" };
  if (error) return { error: "Nie udało się zapisać odpowiedzi" };
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath(`/panel/products/${productId}`);
  return { ok: "sent" };
}

export async function sendAdminMessageAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const ticketId = text(form, "ticketId", 64);
  const body = text(form, "body", 4000);
  if (!UUID_RE.test(ticketId)) return { error: "Nieprawidłowe zgłoszenie" };
  if (!body) return { error: "Wiadomość nie może być pusta" };
  const { error } = await db().from("ticket_messages").insert({ ticket_id: ticketId, author: "admin", body });
  if (error) return { error: "Nie udało się wysłać wiadomości" };
  await db().from("tickets").update({ status: "answered", updated_at: new Date().toISOString() }).eq("id", ticketId);
  revalidatePath(`/admin/tickets/${ticketId}`);
  revalidatePath(`/panel/tickets/${ticketId}`);
  return { ok: "sent" };
}

export async function setTicketStatusAction(form: FormData) {
  await requireAdmin();
  const ticketId = text(form, "ticketId", 64);
  if (!UUID_RE.test(ticketId)) return;
  const status = oneOf(text(form, "status", 16), TICKET_STATUSES, "open");
  await db().from("tickets").update({ status, updated_at: new Date().toISOString() }).eq("id", ticketId);
  revalidatePath(`/admin/tickets/${ticketId}`);
  revalidatePath("/admin/tickets");
  revalidatePath(`/panel/tickets/${ticketId}`);
}

export async function updateClientAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id", 64);
  if (!UUID_RE.test(id)) return { error: "Nieprawidłowy klient" };
  const display_name = optionalText(form, "display_name", 80);
  const email = optionalText(form, "email", 160)?.toLowerCase() ?? null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Nieprawidłowy adres e-mail" };
  const { error } = await db().from("clients").update({ display_name, email }).eq("id", id);
  if (error) return { error: "Nie udało się zapisać zmian" };
  revalidatePath(`/admin/clients/${id}`);
  revalidatePath("/admin/clients");
  return { ok: "Dane klienta zapisane" };
}

export async function signOutClientAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id", 64);
  if (!UUID_RE.test(id)) return { error: "Nieprawidłowy klient" };
  const { data } = await db().from("clients").select("session_version").eq("id", id).maybeSingle();
  if (!data) return { error: "Nie znaleziono klienta" };
  const { error } = await db().from("clients").update({ session_version: data.session_version + 1 }).eq("id", id);
  if (error) return { error: "Nie udało się wylogować klienta" };
  return { ok: "Klient został wylogowany ze wszystkich urządzeń" };
}

export async function deleteClientAction(form: FormData) {
  await requireAdmin();
  const id = text(form, "id", 64);
  if (!UUID_RE.test(id)) return;
  await db().from("clients").delete().eq("id", id);
  revalidatePath("/admin/clients");
  redirect("/admin/clients");
}
