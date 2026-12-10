"use client";

import { useState } from "react";
import { IconPlus } from "../icons";

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="faq">
      {items.map((item, i) => {
        const on = open === i;
        return (
          <div key={item.q} className={`faq-item ${on ? "on" : ""}`} data-reveal style={{ "--d": i } as React.CSSProperties}>
            <button type="button" className="faq-q" aria-expanded={on} onClick={() => setOpen(on ? null : i)}>
              <span>{item.q}</span>
              <IconPlus />
            </button>
            <div className={`reveal ${on ? "on" : ""}`}>
              <div className="reveal-in">
                <p className="faq-a">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
