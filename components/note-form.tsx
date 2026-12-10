"use client";

import { useActionState, useEffect, useRef } from "react";
import { Submit } from "./submit";
import type { FormState } from "@/lib/types";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

export function NoteForm({
  action,
  productId,
  placeholder,
  button,
}: {
  action: Action;
  productId: string;
  placeholder: string;
  button: string;
}) {
  const [state, run] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} action={run} className="form">
      <input type="hidden" name="productId" value={productId} />
      <label htmlFor={`note-${productId}`} className="sr-only">
        {placeholder}
      </label>
      <textarea id={`note-${productId}`} name="body" className="textarea" placeholder={placeholder} required maxLength={4000} />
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
        <Submit className="btn btn-primary btn-sm" pendingText="Zapisywanie">
          {button}
        </Submit>
      </div>
    </form>
  );
}
