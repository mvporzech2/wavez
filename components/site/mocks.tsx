import { IconBox, IconChat, IconCheck, IconClock, IconSpark, IconUser, IconWave } from "../icons";

const pipe = ["Oczekuje", "Analiza", "Projekt", "Kod", "Testy", "Gotowe"];

/** Podgląd panelu klienta w sekcji hero — zbudowany z tych samych klas co prawdziwy panel. */
export function HeroMock() {
  return (
    <div className="hero-visual" aria-hidden>
      <div className="hero-ring" />
      <div className="mock-window">
        <div className="mock-chrome">
          <span />
          <span />
          <span />
          <em>wavez.pl/panel</em>
        </div>
        <div className="mock-body">
          <div className="mock-head">
            <div>
              <small>Cześć,</small>
              <strong>
                <span className="silver">Aurora Studio</span>
              </strong>
            </div>
            <span className="btn btn-primary btn-sm">Napisz do nas</span>
          </div>
          <div className="mock-stats">
            <div className="stat accent">
              <span>W realizacji</span>
              <strong>2</strong>
            </div>
            <div className="stat">
              <span>Dostarczone</span>
              <strong>4</strong>
            </div>
          </div>
          <div className="product-card mock-product">
            <div className="product-card-top">
              <div>
                <h3>Sklep Aurora</h3>
                <div className="cat">Sklep internetowy</div>
              </div>
              <span className="badge s-development">Programowanie</span>
            </div>
            <div className="progress">
              <div className="progress-row">
                <span>Postęp</span>
                <strong>68%</strong>
              </div>
              <div className="bar">
                <span style={{ width: "68%" }} />
              </div>
            </div>
            <div className="pipeline mini-pipeline">
              {pipe.map((p, i) => (
                <div key={p} className={`pipe ${i < 3 ? "done" : i === 3 ? "current" : ""}`}>
                  {p}
                </div>
              ))}
            </div>
            <div className="product-card-foot">
              <span className="chips">
                <span className="chip lang">Next.js</span>
                <span className="chip lang">TypeScript</span>
              </span>
              <span className="inline muted">
                <IconClock width={15} height={15} /> Zostało 9 dni
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="float-card float-a">
        <span className="float-icon">
          <IconSpark />
        </span>
        <div>
          <strong>Nowa aktualizacja</strong>
          <span>Ukończono koszyk i płatności</span>
        </div>
      </div>

      <div className="float-card float-b">
        <span className="avatar pinkish">WZ</span>
        <div>
          <strong>Zespół WaveZ</strong>
          <span>Podgląd strony jest już online</span>
        </div>
      </div>
    </div>
  );
}

/** Miniatura panelu klienta: sidebar + zgłoszenie + oś aktualizacji. */
export function PanelMock() {
  return (
    <div className="panel-mock" aria-hidden>
      <aside className="pm-side">
        <span className="brand">
          <span className="brand-mark">
            <IconWave />
          </span>
          <span>
            <span className="silver">WaveZ</span> Panel
          </span>
        </span>
        <div className="nav">
          <span className="nav-link active">
            <IconBox /> Moje produkty
          </span>
          <span className="nav-link">
            <IconChat /> Zgłoszenia <span className="count">1</span>
          </span>
          <span className="nav-link">
            <IconUser /> Konto
          </span>
        </div>
      </aside>
      <div className="pm-main">
        <div className="card pm-chat">
          <div className="pm-chat-head">
            <strong>Poprawki w sekcji kontakt</strong>
            <span className="badge t-answered">Odpowiedziano</span>
          </div>
          <div className="msg mine">
            <span className="avatar">AS</span>
            <div className="bubble">
              <p>Czy możemy dodać mapę dojazdu pod formularzem?</p>
              <time>10:24</time>
            </div>
          </div>
          <div className="msg">
            <span className="avatar pinkish">WZ</span>
            <div className="bubble">
              <p>Jasne! Dodane — sprawdź podgląd 👀</p>
              <time>10:41</time>
            </div>
          </div>
        </div>
        <div className="card pm-timeline">
          <div className="pm-toast">
            <IconCheck /> Zaliczka wpłacona
          </div>
          <div className="timeline">
            <div className="tl-item">
              <strong>Wdrożono podgląd</strong>
              <time>dziś</time>
            </div>
            <div className="tl-item">
              <strong>Ukończono stronę główną</strong>
              <time>wczoraj</time>
            </div>
            <div className="tl-item">
              <strong>Akceptacja projektu</strong>
              <time>3 dni temu</time>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
