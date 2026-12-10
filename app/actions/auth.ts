"use server";

import { redirect } from "next/navigation";
import { getClient } from "@/lib/auth";
import { claimInvite } from "@/lib/accounts";
import { INVITE_RE } from "@/lib/oauth";
import { destroySession } from "@/lib/session";
import { text } from "@/lib/validate";
import type { FormState } from "@/lib/types";

export async function claimInviteAction(_: FormState, form: FormData): Promise<FormState> {
  const client = await getClient();
  if (!client) return { error: "Zaloguj się, aby przypisać zamówienie do konta" };
  const token = text(form, "token", 128);
  if (!INVITE_RE.test(token)) return { error: "Ten link jest nieaktywny lub został już wykorzystany" };
  const result = await claimInvite(token, client.id);
  if (result.error === "invite") return { error: "Ten link jest nieaktywny lub został już wykorzystany" };
  if (!result.productId) return { error: "Nie udało się przypisać zamówienia. Spróbuj ponownie." };
  redirect(`/panel/products/${result.productId}`);
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
