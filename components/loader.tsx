/** Animowany znak WaveZ — używany w ekranie startowym i przy przejściach między stronami. */
export function WaveLoader({ label = "Ładowanie", size = "md" }: { label?: string; size?: "md" | "lg" }) {
  return (
    <div className={`wz-loader wz-loader-${size}`} role="status" aria-live="polite">
      <span className="wz-loader-mark">
        <svg viewBox="0 0 48 24" fill="none" aria-hidden>
          <path className="wz-wave-bg" d="M2 12c5 0 5-8 10-8s5 8 10 8 5-8 10-8 5 8 10 8 5-8 10-8" />
          <path className="wz-wave" d="M2 12c5 0 5-8 10-8s5 8 10 8 5-8 10-8 5 8 10 8 5-8 10-8" />
        </svg>
      </span>
      <span className="wz-loader-label">
        {label}
        <span className="wz-dots" aria-hidden>
          <i />
          <i />
          <i />
        </span>
      </span>
    </div>
  );
}

/** Szkielet strony w panelu — pokazywany od razu po kliknięciu, zanim serwer odda dane. */
export function PanelSkeleton() {
  return (
    <div className="page sk-page" aria-busy>
      <div className="page-head">
        <div className="sk-col">
          <span className="sk sk-title" />
          <span className="sk sk-line" style={{ width: 260 }} />
        </div>
        <WaveLoader />
      </div>
      <div className="stats">
        <span className="sk sk-stat" />
        <span className="sk sk-stat" />
        <span className="sk sk-stat" />
      </div>
      <div className="card sk-col" style={{ gap: 16 }}>
        {[72, 54, 64, 46, 58].map((w, i) => (
          <div key={i} className="sk-row" style={{ "--i": i } as React.CSSProperties}>
            <span className="sk sk-avatar" />
            <span className="sk sk-line" style={{ width: `${w}%` }} />
            <span className="sk sk-pill" />
          </div>
        ))}
      </div>
    </div>
  );
}
