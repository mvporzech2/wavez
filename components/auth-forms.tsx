"use client";

import { useActionState } from "react";
import { claimInviteAction } from "@/app/actions/auth";
import { IconDiscord, IconGoogle } from "./icons";
import { Submit } from "./submit";

type Providers = { discord: boolean; google: boolean };

function href(provider: "discord" | "google", params: Record<string, string | undefined>) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
  const s = qs.toString();
  return `/auth/${provider}${s ? `?${s}` : ""}`;
}

export function OAuthButtons({
  providers,
  invite,
  next,
  link,
  only,
}: {
  providers: Providers;
  invite?: string;
  next?: string;
  link?: boolean;
  only?: "discord" | "google";
}) {
  const params = { invite, next, link: link ? "1" : undefined };
  const items = [
    { id: "discord" as const, label: "Discord", Icon: IconDiscord },
    { id: "google" as const, label: "Google", Icon: IconGoogle },
  ].filter((p) => !only || p.id === only);

  return (
    <div className="oauth">
      {items.map(({ id, label, Icon }) =>
        providers[id] ? (
          <a key={id} href={href(id, params)} className={`btn oauth-btn oauth-${id}`}>
            <Icon />
            {link ? `Połącz z ${label}` : `Kontynuuj przez ${label}`}
          </a>
        ) : (
          <span key={id} className={`btn oauth-btn oauth-${id} is-off`} aria-disabled title="Ta metoda logowania nie jest jeszcze skonfigurowana">
            <Icon />
            {label} — niedostępne
          </span>
        ),
      )}
    </div>
  );
}

export function ClaimInviteForm({ token, name }: { token: string; name: string }) {
  const [state, action] = useActionState(claimInviteAction, undefined);
  return (
    <form action={action} className="form">
      <input type="hidden" name="token" value={token} />
      {state?.error ? (
        <div className="alert alert-error" role="alert">
          {state.error}
        </div>
      ) : null}
      <Submit className="btn btn-primary btn-block" pendingText="Przypisywanie">
        Dodaj do konta {name}
      </Submit>
    </form>
  );
}
