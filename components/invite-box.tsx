"use client";

import { useActionState, useState } from "react";
import { createInviteAction, revokeInviteAction } from "@/app/actions/admin";
import { IconCheck, IconCopy, IconLink } from "./icons";
import { Submit } from "./submit";
import { dateTime } from "@/lib/format";

export function InviteBox({ productId, active }: { productId: string; active: { expires_at: string } | null }) {
  const [state, action] = useActionState(createInviteAction, undefined);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!state?.link) return;
    try {
      await navigator.clipboard.writeText(state.link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="card rise" style={{ "--i": 1 } as React.CSSProperties}>
      <div className="card-head">
        <h2>Link do zamówienia</h2>
        <IconLink className="muted" width={18} height={18} />
      </div>
      <p className="muted" style={{ fontSize: 13.5, marginBottom: 16 }}>
        Jednorazowy link dla klienta. Po zalogowaniu przez Discord lub Google produkt zostanie automatycznie przypisany do jego konta.
      </p>

      {state?.link ? (
        <div className="form">
          <div className="invite-link">
            <input className="input" readOnly value={state.link} aria-label="Link do zamówienia" onFocus={(e) => e.currentTarget.select()} />
            <button type="button" className="btn btn-silver" onClick={copy} aria-label="Kopiuj link">
              {copied ? <IconCheck /> : <IconCopy />}
            </button>
          </div>
          <span className="hint">Ważny do {dateTime(state.expires!)}. Link jest widoczny tylko teraz, skopiuj go.</span>
        </div>
      ) : active ? (
        <div className="alert alert-ok" style={{ marginBottom: 14 }}>
          Aktywny link ważny do {dateTime(active.expires_at)}. Wygenerowanie nowego unieważni poprzedni.
        </div>
      ) : null}

      <form action={action} className="inline" style={{ marginTop: 14 }}>
        <input type="hidden" name="productId" value={productId} />
        <label htmlFor="days" className="sr-only">
          Ważność w dniach
        </label>
        <select id="days" name="days" className="select" defaultValue="7" style={{ width: "auto" }}>
          <option value="1">1 dzień</option>
          <option value="3">3 dni</option>
          <option value="7">7 dni</option>
          <option value="14">14 dni</option>
          <option value="30">30 dni</option>
        </select>
        <Submit className="btn btn-primary" pendingText="Generowanie">
          {state?.link || active ? "Wygeneruj nowy" : "Wygeneruj link"}
        </Submit>
      </form>
      {state?.error ? (
        <div className="alert alert-error" role="alert" style={{ marginTop: 12 }}>
          {state.error}
        </div>
      ) : null}

      {active && !state?.link ? (
        <form action={revokeInviteAction} style={{ marginTop: 10 }}>
          <input type="hidden" name="productId" value={productId} />
          <Submit className="btn btn-danger btn-sm" confirm="Unieważnić aktywny link?">
            Unieważnij link
          </Submit>
        </form>
      ) : null}
    </section>
  );
}
