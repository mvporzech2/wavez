import Link from "next/link";
import "./site.css";
import { Brand } from "@/components/brand";
import { SpotlightCard } from "@/components/spotlight";
import { SiteHeader, type HeaderUser } from "@/components/site/header";
import { RevealObserver } from "@/components/site/reveal";
import { Faq } from "@/components/site/faq";
import { HeroMock, PanelMock } from "@/components/site/mocks";
import {
  IconArrowRight,
  IconCart,
  IconCheck,
  IconCode,
  IconDiscord,
  IconExternal,
  IconGoogle,
  IconLayout,
  IconPen,
  IconRocket,
  IconShield,
} from "@/components/icons";
import { getAdmin, getClient } from "@/lib/auth";
import { faq, panelFeatures, portfolio, promises, services, site, stack, steps, team, type ServiceIcon } from "@/lib/site";

export const dynamic = "force-dynamic";

const SERVICE_ICONS: Record<ServiceIcon, typeof IconCode> = {
  layout: IconLayout,
  rocket: IconRocket,
  cart: IconCart,
  code: IconCode,
  pen: IconPen,
  shield: IconShield,
};

const d = (n: number) => ({ "--d": n }) as React.CSSProperties;
const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

function SectionHead({ eyebrow, title, sub, center }: { eyebrow: string; title: React.ReactNode; sub?: string; center?: boolean }) {
  return (
    <div className={`section-head ${center ? "center" : ""}`} data-reveal>
      <span className="eyebrow">
        <span className="dot" />
        {eyebrow}
      </span>
      <h2>{title}</h2>
      {sub ? <p>{sub}</p> : null}
    </div>
  );
}

export default async function HomePage() {
  const [admin, client] = await Promise.all([getAdmin(), getClient()]);

  const user: HeaderUser = admin
    ? { name: admin.name, avatar: admin.avatar, href: "/admin" }
    : client
      ? { name: client.display_name || client.username, avatar: client.avatar_url, href: "/panel" }
      : null;

  const orderHref = admin ? "/admin" : client ? "/panel/tickets/new" : "/login?next=/panel/tickets/new";
  const year = new Date().getFullYear();

  return (
    <div className="site" id="top">
      <RevealObserver />
      <SiteHeader user={user} />

      <main>
        {/* HERO */}
        <section className="hero-site">
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="eyebrow rise">
                <span className="dot" />
                Studio stron i aplikacji
              </span>
              <h1 className="display rise" style={i(1)}>
                Strony, które <span className="silver">robią falę</span>
                <span className="pink">.</span>
              </h1>
              <p className="lead rise" style={i(2)}>
                WaveZ to zespół, który projektuje i buduje strony, sklepy i aplikacje webowe — od pierwszej rozmowy po wdrożenie. Postęp śledzisz na żywo w swoim panelu klienta.
              </p>
              <div className="hero-cta rise" style={i(3)}>
                <Link href={orderHref} className="btn btn-primary btn-lg">
                  Zamów projekt
                  <IconArrowRight />
                </Link>
                <a href="#proces" className="btn btn-ghost btn-lg">
                  Jak pracujemy
                </a>
              </div>
              <ul className="hero-points rise" style={i(4)}>
                <li>
                  <IconCheck /> Wycena przed startem
                </li>
                <li>
                  <IconCheck /> Panel klienta 24/7
                </li>
                <li>
                  <IconCheck /> Opieka po wdrożeniu
                </li>
              </ul>
            </div>
            <div className="rise" style={i(3)}>
              <HeroMock />
            </div>
          </div>
        </section>

        {/* TECHNOLOGIE */}
        <div className="marquee" aria-label="Technologie, z którymi pracujemy">
          {/* Lista powtórzona 3× w każdej połowie, żeby pasek był ciągły nawet na bardzo szerokich ekranach. */}
          <div className="marquee-track">
            {Array.from({ length: 6 }, () => stack)
              .flat()
              .map((t, n) => (
                <span key={`${t}-${n}`} className="marquee-item" aria-hidden={n >= stack.length}>
                  <span className="marquee-dot" />
                  {t}
                </span>
              ))}
          </div>
        </div>

        {/* USŁUGI */}
        <section id="uslugi" className="section">
          <div className="container">
            <SectionHead
              eyebrow="Usługi"
              title={
                <>
                  Co dla Ciebie <span className="silver">zbudujemy</span>
                </>
              }
              sub="Od prostej wizytówki po rozbudowaną aplikację. Każdy projekt prowadzimy tak samo starannie — i każdy ląduje w Twoim panelu."
            />
            <div className="services">
              {services.map((s, n) => {
                const Icon = SERVICE_ICONS[s.icon];
                return (
                  <div key={s.title} data-reveal style={d(n % 3)}>
                    <SpotlightCard className="product-card service-card">
                      <span className="service-icon">
                        <Icon />
                      </span>
                      <div>
                        <h3>{s.title}</h3>
                        <p>{s.text}</p>
                      </div>
                      <div className="chips">
                        {s.tags.map((t) => (
                          <span key={t} className="chip">
                            {t}
                          </span>
                        ))}
                      </div>
                    </SpotlightCard>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* LICZBY */}
        <section className="container">
          <div className="promises">
            {promises.map((p, n) => (
              <div key={p.label} className={`stat ${n === 0 ? "accent" : ""}`} data-reveal style={d(n)}>
                <strong className={n === 0 ? "silver" : ""}>{p.value}</strong>
                <span>{p.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* PROCES */}
        <section id="proces" className="section">
          <div className="container">
            <SectionHead
              eyebrow="Proces"
              title={
                <>
                  Pięć etapów. <span className="silver">Zero zgadywania.</span>
                </>
              }
              sub="Te same etapy widzisz później w panelu — zawsze wiesz, na jakim jesteśmy kroku i co będzie dalej."
            />
            <ol className="steps">
              {steps.map((s, n) => (
                <li key={s.title} className="step" data-reveal style={d(n)}>
                  <span className="step-num mono">{String(n + 1).padStart(2, "0")}</span>
                  <span className="step-line" />
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* PANEL KLIENTA */}
        <section id="panel" className="section">
          <div className="container showcase">
            <div className="showcase-copy">
              <SectionHead
                eyebrow="Panel klienta"
                title={
                  <>
                    Cały projekt <span className="silver">w jednym panelu</span>
                  </>
                }
                sub="Po zalogowaniu masz wgląd we wszystko, co dzieje się z Twoim zamówieniem. Bez maili, które giną w skrzynce."
              />
              <ul className="feature-list">
                {panelFeatures.map((f, n) => (
                  <li key={f} data-reveal style={d(n)}>
                    <span className="feature-check">
                      <IconCheck />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <div className="login-hint" data-reveal style={d(2)}>
                <span>Zaloguj się przez</span>
                <span className="login-hint-icons">
                  <IconDiscord className="m-discord" />
                  <IconGoogle />
                </span>
                <Link href={user ? user.href : "/login"} className="btn btn-silver btn-sm">
                  {user ? "Otwórz panel" : "Zaloguj się"}
                  <IconArrowRight />
                </Link>
              </div>
            </div>
            <div data-reveal style={d(1)}>
              <PanelMock />
            </div>
          </div>
        </section>

        {/* ZESPÓŁ */}
        {team.length ? (
          <section id="zespol" className="section">
            <div className="container">
              <SectionHead eyebrow="Zespół" title={<>Kto to <span className="silver">robi</span></>} />
              <div className="team-grid">
                {team.map((m, n) => (
                  <div key={m.name} className="card member-card" data-reveal style={d(n % 4)}>
                    <span className="avatar avatar-lg pinkish">
                      {m.avatar ? <img src={m.avatar} alt="" /> : m.name.slice(0, 2).toUpperCase()}
                    </span>
                    <h3>{m.name}</h3>
                    <span className="muted">{m.role}</span>
                    {m.bio ? <p>{m.bio}</p> : null}
                    {m.url ? (
                      <a href={m.url} target="_blank" rel="noopener noreferrer" className="go">
                        Profil <IconExternal />
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* REALIZACJE */}
        {portfolio.length ? (
          <section id="realizacje" className="section">
            <div className="container">
              <SectionHead eyebrow="Realizacje" title={<>Ostatnie <span className="silver">projekty</span></>} />
              <div className="services">
                {portfolio.map((p, n) => (
                  <a key={p.title} href={p.url || undefined} target={p.url ? "_blank" : undefined} rel="noopener noreferrer" data-reveal style={d(n % 3)}>
                    <SpotlightCard className="product-card work-card">
                      <div className="work-thumb">{p.image ? <img src={p.image} alt="" loading="lazy" /> : null}</div>
                      <div>
                        <h3>{p.title}</h3>
                        <div className="cat">{p.category}</div>
                      </div>
                    </SpotlightCard>
                  </a>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* FAQ */}
        <section id="faq" className="section">
          <div className="container faq-wrap">
            <SectionHead
              eyebrow="FAQ"
              title={
                <>
                  Masz pytania? <span className="silver">Mamy odpowiedzi.</span>
                </>
              }
              sub="Nie ma tu Twojego pytania? Zaloguj się i napisz zgłoszenie — odpowiadamy w panelu."
            />
            <Faq items={faq} />
          </div>
        </section>

        {/* CTA */}
        <section id="kontakt" className="section section-last">
          <div className="container">
            <div className="cta-band" data-reveal>
              <span className="eyebrow">
                <span className="dot" />
                Kontakt
              </span>
              <h2>
                Masz pomysł? <span className="silver">Zróbmy z niego falę.</span>
              </h2>
              <p>Zaloguj się, opisz projekt w zgłoszeniu, a my wrócimy z pytaniami i wyceną.</p>
              <div className="hero-cta">
                <Link href={orderHref} className="btn btn-primary btn-lg">
                  Zamów projekt
                  <IconArrowRight />
                </Link>
                {site.discord ? (
                  <a href={site.discord} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-lg">
                    <IconDiscord /> Discord
                  </a>
                ) : null}
                {site.email ? (
                  <a href={`mailto:${site.email}`} className="btn btn-ghost btn-lg">
                    {site.email}
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Brand label="" />
            <p>Projektujemy i budujemy strony, sklepy i aplikacje webowe. Wszystko pod kontrolą w panelu klienta.</p>
          </div>
          <div className="footer-col">
            <strong>Strona</strong>
            <a href="#uslugi">Usługi</a>
            <a href="#proces">Proces</a>
            <a href="#panel">Panel klienta</a>
            <a href="#faq">FAQ</a>
          </div>
          <div className="footer-col">
            <strong>Konto</strong>
            {user ? <Link href={user.href}>Mój panel</Link> : <Link href="/login">Zaloguj się</Link>}
            <Link href={orderHref}>Zamów projekt</Link>
          </div>
          {site.discord || site.email ? (
            <div className="footer-col">
              <strong>Kontakt</strong>
              {site.discord ? (
                <a href={site.discord} target="_blank" rel="noopener noreferrer">
                  Discord
                </a>
              ) : null}
              {site.email ? <a href={`mailto:${site.email}`}>{site.email}</a> : null}
            </div>
          ) : null}
        </div>
        <div className="container footer-bottom">
          <span>© {year} WaveZ. Wszelkie prawa zastrzeżone.</span>
          <a href="#top" className="muted">
            Do góry ↑
          </a>
        </div>
      </footer>
    </div>
  );
}
