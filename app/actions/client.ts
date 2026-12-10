"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireClient } from "@/lib/auth";
import { limited } from "@/lib/rate-limit";
import { UUID_RE, text } from "@/lib/validate";
import type { FormState } from "@/lib/types";

async function ownsProduct(clientId: string, productId: string) {
  if (!UUID_RE.test(productId)) return false;
  const { data } = await db().from("products").select("id").eq("id", productId).eq("client_id", clientId).maybeSingle();
  return Boolean(data);
}

async function ownsTicket(clientId: string, ticketId: string) {
  if (!UUID_RE.test(ticketId)) return null;
  const { data } = await db().from("tickets").select("id, status").eq("id", ticketId).eq("client_id", clientId).maybeSingle();
  return data as { id: string; status: string } | null;
}

export async function addNoteAction(_: FormState, form: FormData): Promise<FormState> {
  const client = await requireClient();
  const productId = text(form, "productId", 64);
  const body = text(form, "body", 4000);
  if (!body) return { error: "Uwaga nie może być pusta" };
  if (limited(`note:${client.id}`, 20, 60 * 1000)) return { error: "Zwolnij trochę, spróbuj za chwilę" };
  if (!(await ownsProduct(client.id, productId))) return { error: "Nie znaleziono produktu" };
  const { error } = await db().from("product_notes").insert({ product_id: productId, author: "client", body });
  if (error) return { error: "Nie udało się zapisać uwagi" };
  revalidatePath(`/panel/products/${productId}`);
  return { ok: "Uwaga dodana" };
}

export async function createTicketAction(_: FormState, form: FormData): Promise<FormState> {
  const client = await requireClient();
  const subject = text(form, "subject", 160);
  const body = text(form, "body", 4000);
  const productId = text(form, "productId", 64);
  if (!subject) return { error: "Podaj temat zgłoszenia" };
  if (!body) return { error: "Opisz swoją sprawę" };
  if (limited(`ticket:${client.id}`, 5, 10 * 60 * 1000)) return { error: "Utworzono zbyt wiele zgłoszeń. Spróbuj później." };

  let linked: string | null = null;
  if (productId) {
    if (!(await ownsProduct(client.id, productId))) return { error: "Nie znaleziono produktu" };
    linked = productId;
  }

  const { data, error } = await db()
    .from("tickets")
    .insert({ client_id: client.id, product_id: linked, subject })
    .select("id")
    .single();
  if (error || !data) return { error: "Nie udało się utworzyć zgłoszenia" };

  await db().from("ticket_messages").insert({ ticket_id: data.id, author: "client", body });
  revalidatePath("/panel/tickets");
  redirect(`/panel/tickets/${data.id}`);
}

export async function sendClientMessageAction(_: FormState, form: FormData): Promise<FormState> {
  const client = await requireClient();
  const ticketId = text(form, "ticketId", 64);
  const body = text(form, "body", 4000);
  if (!body) return { error: "Wiadomość nie może być pusta" };
  if (limited(`msg:${client.id}`, 30, 60 * 1000)) return { error: "Zwolnij trochę, spróbuj za chwilę" };
  const ticket = await ownsTicket(client.id, ticketId);
  if (!ticket) return { error: "Nie znaleziono zgłoszenia" };

  const { error } = await db().from("ticket_messages").insert({ ticket_id: ticketId, author: "client", body });
  if (error) return { error: "Nie udało się wysłać wiadomości" };
  await db().from("tickets").update({ status: "open", updated_at: new Date().toISOString() }).eq("id", ticketId);
  revalidatePath(`/panel/tickets/${ticketId}`);
  return { ok: "sent" };
}

export async function closeTicketAction(form: FormData) {
  const client = await requireClient();
  const ticketId = text(form, "ticketId", 64);
  const ticket = await ownsTicket(client.id, ticketId);
  if (!ticket) return;
  await db().from("tickets").update({ status: "closed", updated_at: new Date().toISOString() }).eq("id", ticketId);
  revalidatePath(`/panel/tickets/${ticketId}`);
  revalidatePath("/panel/tickets");
}
