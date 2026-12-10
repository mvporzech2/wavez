"use client";

import { useActionState, useEffect, useLayoutEffect, useRef } from "react";
import { IconSend } from "./icons";
import { Submit } from "./submit";
import { dateTime } from "@/lib/format";
import type { FormState, TicketMessage } from "@/lib/types";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

export function ChatMessages({
  messages,
  viewer,
  otherInitials,
  myInitials,
}: {
  messages: TicketMessage[];
  viewer: "client" | "admin";
  otherInitials: string;
  myInitials: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const count = useRef(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const first = count.current === 0;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 160;
    if (first || nearBottom || messages.length > count.current) {
      el.scrollTo({ top: el.scrollHeight, behavior: first ? "auto" : "smooth" });
    }
    count.current = messages.length;
  }, [messages.length]);

  return (
    <div ref={ref} className="messages" aria-live="polite">
      {messages.map((m) => {
        const mine = m.author === viewer;
        return (
          <div key={m.id} className={`msg ${mine ? "mine" : ""}`}>
            <span className={`avatar ${m.author === "admin" ? "pinkish" : ""}`}>{mine ? myInitials : otherInitials}</span>
            <div className="bubble">
              <p>{m.body}</p>
              <time dateTime={m.created_at}>{dateTime(m.created_at)}</time>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Composer({ action, ticketId }: { action: Action; ticketId: string }) {
  const [state, run] = useActionState(action, undefined);
  const form = useRef<HTMLFormElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state?.ok) {
      form.current?.reset();
      if (area.current) area.current.style.height = "";
      area.current?.focus();
    }
  }, [state]);

  return (
    <form ref={form} action={run} className="composer">
      <input type="hidden" name="ticketId" value={ticketId} />
      <label htmlFor="composer" className="sr-only">
        Wiadomość
      </label>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
        <textarea
          id="composer"
          ref={area}
          name="body"
          className="textarea"
          placeholder="Napisz wiadomość"
          rows={1}
          required
          maxLength={4000}
          onInput={(e) => {
            const t = e.currentTarget;
            t.style.height = "auto";
            t.style.height = `${Math.min(t.scrollHeight, 180)}px`;
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              form.current?.requestSubmit();
            }
          }}
        />
        {state?.error ? (
          <span className="alert alert-error" role="alert">
            {state.error}
          </span>
        ) : null}
      </div>
      <Submit className="btn btn-primary">
        <IconSend />
        <span className="sr-only">Wyślij</span>
      </Submit>
    </form>
  );
}
