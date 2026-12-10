"use client";

import { useActionState, useState } from "react";
import { createProductAction, updateProductAction } from "@/app/actions/admin";
import { ClientPicker, type ClientOption } from "./client-picker";
import { IconPlus, IconTrash } from "./icons";
import { Submit } from "./submit";
import { TagInput } from "./tag-input";
import {
  CURRENCIES,
  LANGUAGE_SUGGESTIONS,
  PAYMENTS,
  PAYMENT_LABEL,
  PRIORITIES,
  PRIORITY_LABEL,
  STATUSES,
  STATUS_LABEL,
  TECH_SUGGESTIONS,
} from "@/lib/constants";
import type { Product, ProductStatus, TeamMember } from "@/lib/types";

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

export function ProductForm({
  product,
  clients,
  initialClientId = null,
}: {
  product?: Product;
  clients: ClientOption[];
  initialClientId?: string | null;
}) {
  const [state, action] = useActionState(product ? updateProductAction : createProductAction, undefined);
  const [status, setStatus] = useState<ProductStatus>(product?.status ?? "pending");
  const [progress, setProgress] = useState(product?.progress ?? 0);
  const [team, setTeam] = useState<(TeamMember & { key: number })[]>(
    (product?.team ?? []).map((m, idx) => ({ ...m, key: idx })),
  );
  const [nextKey, setNextKey] = useState(team.length + 1);

  return (
    <form action={action} className="stack">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      <section className="card rise" style={i(1)}>
        <h2 className="section-title">Klient</h2>
        <ClientPicker clients={clients} initialId={product ? product.client_id : initialClientId} />
      </section>

      <section className="card rise" style={i(2)}>
        <h2 className="section-title">Informacje</h2>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="name">Nazwa produktu</label>
            <input id="name" name="name" className="input" required maxLength={120} defaultValue={product?.name} />
          </div>
          <div className="field">
            <label htmlFor="category">Rodzaj produktu</label>
            <input id="category" name="category" className="input" maxLength={80} placeholder="Strona internetowa, bot Discord, aplikacja" defaultValue={product?.category ?? ""} />
          </div>
          <div className="field full">
            <label htmlFor="description">Opis</label>
            <textarea id="description" name="description" className="textarea" maxLength={6000} style={{ minHeight: 140 }} defaultValue={product?.description ?? ""} />
          </div>
        </div>
      </section>

      <section className="card rise" style={i(3)}>
        <h2 className="section-title">Status</h2>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              className="select"
              value={status}
              onChange={(e) => {
                const value = e.target.value as ProductStatus;
                setStatus(value);
                if (value === "delivered") setProgress(100);
              }}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="priority">Priorytet</label>
            <select id="priority" name="priority" className="select" defaultValue={product?.priority ?? "normal"}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABEL[p]}
                </option>
              ))}
            </select>
          </div>
          <div className="field full">
            <label htmlFor="progress">Postęp</label>
            <div className="range">
              <input id="progress" name="progress" type="range" min={0} max={100} step={5} value={progress} onChange={(e) => setProgress(Number(e.target.value))} />
              <output htmlFor="progress">{progress}%</output>
            </div>
          </div>
        </div>
      </section>

      <section className="card rise" style={i(4)}>
        <h2 className="section-title">Technologia</h2>
        <div className="form">
          <div className="field">
            <span className="label">Języki programowania</span>
            <TagInput name="languages" initial={product?.languages ?? []} suggestions={LANGUAGE_SUGGESTIONS} mono />
          </div>
          <div className="field">
            <span className="label">Frameworki i narzędzia</span>
            <TagInput name="technologies" initial={product?.technologies ?? []} suggestions={TECH_SUGGESTIONS} />
          </div>
        </div>
      </section>

      <section className="card rise" style={i(5)}>
        <div className="between" style={{ marginBottom: 16 }}>
          <h2 className="section-title" style={{ margin: 0 }}>
            Zespół
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setTeam((t) => [...t, { name: "", role: "", key: nextKey }]);
              setNextKey((k) => k + 1);
            }}
          >
            <IconPlus /> Dodaj osobę
          </button>
        </div>
        {team.length ? (
          <div className="team-rows">
            {team.map((m) => (
              <div key={m.key} className="team-row">
                <input name="team_name" className="input" placeholder="Imię i nazwisko" aria-label="Imię i nazwisko" maxLength={80} defaultValue={m.name} />
                <input name="team_role" className="input" placeholder="Rola, np. Backend" aria-label="Rola" maxLength={80} defaultValue={m.role} />
                <button type="button" className="icon-btn" aria-label="Usuń osobę" onClick={() => setTeam((t) => t.filter((x) => x.key !== m.key))}>
                  <IconTrash />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty small">Nikt nie jest jeszcze przypisany</div>
        )}
      </section>

      <section className="card rise" style={i(6)}>
        <h2 className="section-title">Wycena i płatność</h2>
        <div className="form-grid-3">
          <div className="field">
            <label htmlFor="price">Cena</label>
            <input id="price" name="price" className="input" inputMode="decimal" placeholder="0,00" defaultValue={product?.price ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="deposit">Zaliczka</label>
            <input id="deposit" name="deposit" className="input" inputMode="decimal" placeholder="0,00" defaultValue={product?.deposit ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="currency">Waluta</label>
            <select id="currency" name="currency" className="select" defaultValue={product?.currency ?? "PLN"}>
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="payment_status">Płatność</label>
            <select id="payment_status" name="payment_status" className="select" defaultValue={product?.payment_status ?? "unpaid"}>
              {PAYMENTS.map((p) => (
                <option key={p} value={p}>
                  {PAYMENT_LABEL[p]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="card rise" style={i(7)}>
        <h2 className="section-title">Terminy i linki</h2>
        <div className="form-grid-3">
          <div className="field">
            <label htmlFor="start_date">Start prac</label>
            <input id="start_date" name="start_date" type="date" className="input" defaultValue={product?.start_date ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="deadline">Przewidywane dostarczenie</label>
            <input id="deadline" name="deadline" type="date" className="input" defaultValue={product?.deadline ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="delivered_at">Data dostarczenia</label>
            <input id="delivered_at" name="delivered_at" type="date" className="input" defaultValue={product?.delivered_at ?? ""} />
          </div>
        </div>
        <div className="form-grid" style={{ marginTop: 16 }}>
          <div className="field">
            <label htmlFor="preview_url">Link do podglądu</label>
            <input id="preview_url" name="preview_url" type="url" className="input" placeholder="https://" defaultValue={product?.preview_url ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="repo_url">Repozytorium</label>
            <input id="repo_url" name="repo_url" type="url" className="input" placeholder="https://" defaultValue={product?.repo_url ?? ""} />
          </div>
        </div>
        {status === "delivered" ? (
          <div className="form-grid" style={{ marginTop: 16 }}>
            <div className="field full">
              <label htmlFor="download_url">Link do pobrania produktu</label>
              <input id="download_url" name="download_url" type="url" className="input" placeholder="https://" defaultValue={product?.download_url ?? ""} />
            </div>
          </div>
        ) : null}
      </section>

      <div className="form-actions">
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
        <Submit pendingText="Zapisywanie">{product ? "Zapisz zmiany" : "Utwórz produkt"}</Submit>
      </div>
    </form>
  );
}
