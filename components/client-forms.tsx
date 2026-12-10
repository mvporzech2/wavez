"use client";

import { useActionState } from "react";
import { signOutClientAction, updateClientAction } from "@/app/actions/admin";
import { Submit } from "./submit";
import type { Client } from "@/lib/types";

function Feedback({ state }: { state: { error?: string; ok?: string } | undefined }) {
  if (state?.error)
    return (
      <span className="alert alert-error" role="alert">
        {state.error}
      </span>
    );
  if (state?.ok)
    return (
      <span className="alert alert-ok" role="status">
        {state.ok}
      </span>
    );
  return <span />;
}

export function ClientDetailsForm({ client }: { client: Client }) {
  const [state, action] = useActionState(updateClientAction, undefined);
  return (
    <form action={action} className="form">
      <input type="hidden" name="id" value={client.id} />
      <div className="field">
        <label htmlFor="display_name">Wyświetlana nazwa</label>
        <input id="display_name" name="display_name" className="input" maxLength={80} defaultValue={client.display_name ?? ""} />
      </div>
      <div className="field">
        <label htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" className="input" maxLength={160} defaultValue={client.email ?? ""} />
      </div>
      <div className="between">
        <Feedback state={state} />
        <Submit className="btn btn-primary btn-sm" pendingText="Zapisywanie">
          Zapisz
        </Submit>
      </div>
    </form>
  );
}

export function SignOutClientForm({ clientId }: { clientId: string }) {
  const [state, action] = useActionState(signOutClientAction, undefined);
  return (
    <form action={action} className="form">
      <input type="hidden" name="id" value={clientId} />
      <div className="between">
        <Feedback state={state} />
        <Submit className="btn btn-ghost btn-sm" pendingText="Wylogowywanie" confirm="Wylogować klienta ze wszystkich urządzeń?">
          Wyloguj wszędzie
        </Submit>
      </div>
    </form>
  );
}
