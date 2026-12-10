"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { replyNoteAction } from "@/app/actions/admin";
import { Submit } from "./submit";

export function NoteReply({ productId, noteId }: { productId: string; noteId: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(replyNoteAction, undefined);
  const form = useRef<HTMLFormElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state?.ok) {
      form.current?.reset();
      setOpen(false);
    }
  }, [state]);

  useEffect(() => {
    if (open) area.current?.focus();
  }, [open]);

  return (
    <div className="reply-box">
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? "Anuluj" : "Odpowiedz"}
      </button>
      <div className={`reveal ${open ? "on" : ""}`}>
        <div className="reveal-in">
          <form ref={form} action={action} className="form reply-form">
            <input type="hidden" name="productId" value={productId} />
            <input type="hidden" name="noteId" value={noteId} />
            <label className="sr-only" htmlFor={`reply-${noteId}`}>
              Odpowiedź na uwagę
            </label>
            <textarea
              id={`reply-${noteId}`}
              ref={area}
              name="body"
              className="textarea"
              placeholder="Odpowiedz na tę uwagę"
              required
              maxLength={4000}
            />
            {state?.error ? (
              <div className="alert alert-error" role="alert">
                {state.error}
              </div>
            ) : null}
            <div className="between">
              <span />
              <Submit className="btn btn-primary btn-sm" pendingText="Wysyłanie">
                Wyślij odpowiedź
              </Submit>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
