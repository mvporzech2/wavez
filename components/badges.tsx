import { PAYMENT_LABEL, PIPELINE, STATUS_LABEL, TICKET_LABEL } from "@/lib/constants";
import type { PaymentStatus, ProductStatus, TicketStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: ProductStatus }) {
  return <span className={`badge s-${status}`}>{STATUS_LABEL[status]}</span>;
}

export function TicketBadge({ status }: { status: TicketStatus }) {
  return <span className={`badge t-${status}`}>{TICKET_LABEL[status]}</span>;
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return <span className={`badge p-${status}`}>{PAYMENT_LABEL[status]}</span>;
}

export function Progress({ value, label = "Postęp" }: { value: number; label?: string }) {
  return (
    <div className="progress">
      <div className="progress-row">
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>
      <div className="bar" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <span style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function Pipeline({ status }: { status: ProductStatus }) {
  const index = PIPELINE.indexOf(status);
  return (
    <div className="pipeline" aria-label="Etapy realizacji">
      {PIPELINE.map((step, i) => {
        const cls = index === -1 ? "" : i < index ? "done" : i === index ? "current" : "";
        return (
          <div key={step} className={`pipe ${cls}`} aria-current={i === index ? "step" : undefined}>
            {STATUS_LABEL[step]}
          </div>
        );
      })}
    </div>
  );
}
