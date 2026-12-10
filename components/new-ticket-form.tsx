"use client";

import { useActionState } from "react";
import { createTicketAction } from "@/app/actions/client";
import { Submit } from "./submit";

export function NewTicketForm({ products, preselect }: { products: { id: string; name: string }[]; preselect?: string }) {
  const [state, action] = useActionState(createTicketAction, undefined);
  return (
    <form action={action} className="form">
      <div className="field">
        <label htmlFor="subject">Temat</label>
        <input id="subject" name="subject" className="input" required maxLength={160} autoFocus />
      </div>
      {products.length ? (
        <div className="field">
          <label htmlFor="productId">Dotyczy produktu</label>
          <select id="productId" name="productId" className="select" defaultValue={preselect ?? ""}>
            <option value="">Sprawa ogólna</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="body">Wiadomość</label>
        <textarea id="body" name="body" className="textarea" style={{ minHeight: 180 }} required maxLength={4000} />
      </div>
      {state?.error ? (
        <div className="alert alert-error" role="alert">
          {state.error}
        </div>
      ) : null}
      <div className="inline" style={{ justifyContent: "flex-end" }}>
        <Submit pendingText="Wysyłanie">Wyślij zgłoszenie</Submit>
      </div>
    </form>
  );
}
