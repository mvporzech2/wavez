import { IconClock, IconCode, IconDownload, IconExternal, IconEye } from "./icons";
import { PaymentBadge, Pipeline, Progress, StatusBadge } from "./badges";
import { PRIORITY_LABEL } from "@/lib/constants";
import { date, dateTime, daysLeftLabel, initials, money } from "@/lib/format";
import type { Product, ProductUpdate } from "@/lib/types";

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

export function ProductHero({ product, meta }: { product: Product; meta?: React.ReactNode }) {
  return (
    <section className="hero rise" style={i(1)}>
      <div className="hero-top">
        <div>
          <h1>{product.name}</h1>
          <div className="cat">{product.category || "Projekt"}</div>
          {meta ? <div className="muted" style={{ marginTop: 8, fontSize: 13.5 }}>{meta}</div> : null}
        </div>
        <StatusBadge status={product.status} />
      </div>
      {product.description ? <p className="desc">{product.description}</p> : null}
      <Progress value={product.progress} label="Postęp realizacji" />
      <Pipeline status={product.status} />
      {product.status === "delivered" && product.download_url ? (
        <a className="btn btn-primary" href={product.download_url} target="_blank" rel="noopener noreferrer" style={{ marginTop: 26 }}>
          <IconDownload /> Pobierz produkt
        </a>
      ) : null}
    </section>
  );
}

export function ProductStack({ product }: { product: Product }) {
  if (!product.languages.length && !product.technologies.length) return null;
  return (
    <section className="card rise" style={i(2)}>
      <div className="card-head">
        <h2>Technologia</h2>
      </div>
      {product.languages.length ? (
        <>
          <div className="label" style={{ marginBottom: 10 }}>
            Języki programowania
          </div>
          <div className="chips">
            {product.languages.map((l) => (
              <span key={l} className="chip lang">
                {l}
              </span>
            ))}
          </div>
        </>
      ) : null}
      {product.languages.length && product.technologies.length ? <div className="divider" /> : null}
      {product.technologies.length ? (
        <>
          <div className="label" style={{ marginBottom: 10 }}>
            Frameworki i narzędzia
          </div>
          <div className="chips">
            {product.technologies.map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}

export function ProductTimeline({ updates, children }: { updates: ProductUpdate[]; children?: (u: ProductUpdate) => React.ReactNode }) {
  return (
    <section className="card rise" style={i(3)}>
      <div className="card-head">
        <h2>Historia projektu</h2>
        <span className="muted">{updates.length}</span>
      </div>
      {updates.length ? (
        <div className="timeline">
          {updates.map((u) => (
            <div key={u.id} className="tl-item">
              <div className="tl-actions">
                <strong>{u.title}</strong>
                {children ? children(u) : null}
              </div>
              <time dateTime={u.created_at}>{dateTime(u.created_at)}</time>
              {u.body ? <p>{u.body}</p> : null}
            </div>
          ))}
        </div>
      ) : (
        <div className="empty small">Brak wpisów</div>
      )}
    </section>
  );
}

export function ProductAside({ product }: { product: Product }) {
  const delivered = product.status === "delivered";
  const remaining = product.deposit && product.price ? Math.max(0, product.price - product.deposit) : null;
  return (
    <>
      <section className="card rise" style={i(2)}>
        <div className="card-head">
          <h2>Wycena</h2>
          {delivered ? null : <PaymentBadge status={product.payment_status} />}
        </div>
        <div className="price silver">{money(product.price, product.currency)}</div>
        {delivered ? null : (
          <div className="facts" style={{ marginTop: 18 }}>
            {product.deposit !== null ? (
              <div className="fact">
                <span>Zaliczka</span>
                <strong>{money(product.deposit, product.currency)}</strong>
              </div>
            ) : null}
            {remaining !== null ? (
              <div className="fact">
                <span>Pozostało do zapłaty</span>
                <strong>{product.payment_status === "paid" ? money(0, product.currency) : money(remaining, product.currency)}</strong>
              </div>
            ) : null}
            <div className="fact">
              <span>Priorytet</span>
              <strong>{PRIORITY_LABEL[product.priority]}</strong>
            </div>
          </div>
        )}
      </section>

      {delivered ? null : (
        <section className="card rise" style={i(3)}>
          <div className="card-head">
            <h2>Terminy</h2>
          </div>
          <div className="facts">
            <div className="fact">
              <span>Start prac</span>
              <strong>{date(product.start_date)}</strong>
            </div>
            <div className="fact">
              <span>Przewidywane dostarczenie</span>
              <strong>{date(product.deadline)}</strong>
            </div>
            {product.delivered_at ? (
              <div className="fact">
                <span>Dostarczono</span>
                <strong>{date(product.delivered_at)}</strong>
              </div>
            ) : null}
            <div className="fact">
              <span>Ostatnia aktualizacja</span>
              <strong>{dateTime(product.updated_at)}</strong>
            </div>
          </div>
          {product.status !== "delivered" && product.status !== "cancelled" ? (
            <div className="countdown">
              <IconClock />
              <div>
                <strong>{daysLeftLabel(product.deadline)}</strong>
                <span>do przewidywanego terminu</span>
              </div>
            </div>
          ) : null}
        </section>
      )}

      <section className="card rise" style={i(4)}>
        <div className="card-head">
          <h2>Zespół</h2>
          <span className="muted">{product.team.length}</span>
        </div>
        {product.team.length ? (
          <div className="team">
            {product.team.map((m, idx) => (
              <div key={`${m.name}-${idx}`} className="member">
                <span className={`avatar ${idx === 0 ? "pinkish" : ""}`}>{initials(m.name)}</span>
                <div>
                  <strong>{m.name}</strong>
                  <span>{m.role || "Członek zespołu"}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty small">Zespół zostanie wkrótce przydzielony</div>
        )}
      </section>

      {product.preview_url || product.repo_url || (delivered && product.download_url) ? (
        <section className="card rise" style={i(5)}>
          <div className="card-head">
            <h2>Linki</h2>
          </div>
          <div className="links">
            {delivered && product.download_url ? (
              <a className="link-row" href={product.download_url} target="_blank" rel="noopener noreferrer">
                <IconDownload />
                Pobierz produkt
                <IconExternal className="ext" />
              </a>
            ) : null}
            {product.preview_url ? (
              <a className="link-row" href={product.preview_url} target="_blank" rel="noopener noreferrer">
                <IconEye />
                Podgląd
                <IconExternal className="ext" />
              </a>
            ) : null}
            {product.repo_url ? (
              <a className="link-row" href={product.repo_url} target="_blank" rel="noopener noreferrer">
                <IconCode />
                Repozytorium
                <IconExternal className="ext" />
              </a>
            ) : null}
          </div>
        </section>
      ) : null}
    </>
  );
}
