import type { Currency, PaymentStatus, Priority, ProductStatus, TicketStatus } from "./types";

export const CLIENT_COLUMNS = "id, username, display_name, email, avatar_url, discord_id, google_id, session_version, created_at";

export const PIPELINE: ProductStatus[] = ["pending", "analysis", "design", "development", "testing", "delivered"];

export const STATUSES: ProductStatus[] = [...PIPELINE, "paused", "cancelled"];

export const STATUS_LABEL: Record<ProductStatus, string> = {
  pending: "Oczekuje",
  analysis: "Analiza",
  design: "Projektowanie",
  development: "Programowanie",
  testing: "Testy",
  delivered: "Dostarczony",
  paused: "Wstrzymany",
  cancelled: "Anulowany",
};

export const PRIORITIES: Priority[] = ["low", "normal", "high"];

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: "Niski",
  normal: "Normalny",
  high: "Wysoki",
};

export const PAYMENTS: PaymentStatus[] = ["unpaid", "deposit", "paid"];

export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  unpaid: "Nieopłacony",
  deposit: "Zaliczka wpłacona",
  paid: "Opłacony",
};

export const CURRENCIES: Currency[] = ["PLN", "EUR", "USD"];

export const TICKET_STATUSES: TicketStatus[] = ["open", "answered", "closed"];

export const TICKET_LABEL: Record<TicketStatus, string> = {
  open: "Otwarty",
  answered: "Odpowiedziano",
  closed: "Zamknięty",
};

export const LANGUAGE_SUGGESTIONS = [
  "TypeScript",
  "JavaScript",
  "Python",
  "Go",
  "Rust",
  "Java",
  "Kotlin",
  "C#",
  "C++",
  "PHP",
  "Ruby",
  "Swift",
  "Dart",
  "Lua",
  "SQL",
  "HTML",
  "CSS",
];

export const TECH_SUGGESTIONS = [
  "Next.js",
  "React",
  "Vue",
  "Svelte",
  "Node.js",
  "Express",
  "NestJS",
  "Django",
  "FastAPI",
  "Laravel",
  "Supabase",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "Docker",
  "Tailwind",
  "Discord.js",
  "Electron",
  "React Native",
  "Flutter",
];
