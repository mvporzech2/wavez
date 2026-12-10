import { initials } from "@/lib/format";

export function Avatar({ name, src, className = "" }: { name: string; src?: string | null; className?: string }) {
  return (
    <span className={`avatar ${className}`}>
      {src ? <img src={src} alt="" referrerPolicy="no-referrer" loading="lazy" /> : initials(name) || "?"}
    </span>
  );
}
