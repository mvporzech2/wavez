"use client";

import { useActionState, useEffect, useRef } from "react";
import { addUpdateAction } from "@/app/actions/admin";
import { Submit } from "./submit";

export function UpdateForm({ productId }: { productId: string }) {
  const [state, action] = useActionState(addUpdateAction, undefined);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} action={action} className="form">
      <input type="hidden" name="productId" value={productId} />
      <div className="field">
        <label htmlFor="upd-title">Tytuł</label>
        <input id="upd-title" name="title" className="input" required maxLength={160} placeholder="Ukończono panel logowania" />
      </div>
      <div className="field">
        <label htmlFor="upd-body">Szczegóły</label>
        <textarea id="upd-body" name="body" className="textarea" maxLength={4000} style={{ minHeight: 80 }} />
      </div>
      <div className="between">
        <span>
          {state?.error ? (
            <span className="alert alert-error" role="alert">
              {state.error}
            </span>
          ) : null}
          {state?.ok ? (
            <span className="alert alert-ok" role="status">
              {state.ok}
            </span>
          ) : null}
        </span>
        <Submit className="btn btn-primary btn-sm" pendingText="Dodawanie">
          Dodaj wpis
        </Submit>
      </div>
    </form>
  );
}
