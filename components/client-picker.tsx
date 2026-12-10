"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { IconSearch } from "./icons";
import { initials } from "@/lib/format";

export type ClientOption = { id: string; username: string; display_name: string | null };

export function ClientPicker({ clients, initialId }: { clients: ClientOption[]; initialId: string | null }) {
  const [mode, setMode] = useState<"new" | "existing">(initialId ? "existing" : "new");
  const [selectedId, setSelectedId] = useState<string | null>(initialId);
  const [picking, setPicking] = useState(false);
  const [query, setQuery] = useState("");
  const seg = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState({ left: 4, width: 0 });

  const selected = clients.find((c) => c.id === selectedId) ?? null;

  useLayoutEffect(() => {
    const btn = seg.current?.querySelector<HTMLButtonElement>(`button[data-mode="${mode}"]`);
    if (btn) setThumb({ left: btn.offsetLeft, width: btn.offsetWidth });
  }, [mode]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? clients.filter((c) => c.username.includes(q) || (c.display_name ?? "").toLowerCase().includes(q))
      : clients;
    return list.slice(0, 60);
  }, [clients, query]);

  return (
    <div className="form">
      <input type="hidden" name="clientMode" value={mode} />
      <input type="hidden" name="clientId" value={mode === "existing" ? (selectedId ?? "") : ""} />

      <div ref={seg} className="segmented" role="radiogroup" aria-label="Rodzaj klienta">
        <span className="thumb" style={{ left: thumb.left, width: thumb.width }} />
        <button type="button" data-mode="new" role="radio" aria-checked={mode === "new"} className={mode === "new" ? "on" : ""} onClick={() => setMode("new")}>
          Nowy klient
        </button>
        <button
          type="button"
          data-mode="existing"
          role="radio"
          aria-checked={mode === "existing"}
          className={mode === "existing" ? "on" : ""}
          onClick={() => setMode("existing")}
        >
          Zarejestrowany klient
        </button>
      </div>

      <div className="client-toggle">
        <div className={`reveal ${mode === "new" ? "on" : ""}`}>
          <div className="reveal-in">
            <p className="hint">Po zapisaniu produktu wygenerujesz jednorazowy link, przez który klient zaloguje się i przejmie zamówienie.</p>
          </div>
        </div>

        <div className={`reveal ${mode === "existing" ? "on" : ""}`}>
          <div className="reveal-in">
            {clients.length ? (
              <>
                <div className={`reveal ${selected && !picking ? "on" : ""}`}>
                  <div className="reveal-in">
                    {selected ? (
                      <div className="picked">
                        <span className="avatar pinkish">{initials(selected.display_name || selected.username)}</span>
                        <div className="picked-info">
                          <strong>{selected.display_name || selected.username}</strong>
                          <span>@{selected.username}</span>
                        </div>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPicking(true)}>
                          Zmień
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className={`reveal ${!selected || picking ? "on" : ""}`}>
                  <div className="reveal-in">
                    <div className="client-panel">
                      <div className="search">
                        <IconSearch />
                        <input
                          className="input"
                          placeholder="Szukaj po username"
                          value={query}
                          autoComplete="off"
                          aria-label="Szukaj klienta"
                          onChange={(e) => setQuery(e.target.value)}
                        />
                      </div>
                      {results.length ? (
                        <div className="client-choices">
                          {results.map((c, i) => (
                            <button
                              key={c.id}
                              type="button"
                              aria-pressed={selectedId === c.id}
                              className={`choice ${selectedId === c.id ? "on" : ""}`}
                              style={{ "--i": i } as React.CSSProperties}
                              onClick={() => {
                                setSelectedId(c.id);
                                setPicking(false);
                              }}
                            >
                              <span className="avatar">{initials(c.display_name || c.username)}</span>
                              <span className="choice-name">{c.display_name || c.username}</span>
                              <span className="choice-user">@{c.username}</span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="empty small">Nie znaleziono klienta</div>
                      )}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="empty small">Brak zarejestrowanych klientów</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
