export type TeamMember = { name: string; role: string };

export type ProductStatus =
  | "pending"
  | "analysis"
  | "design"
  | "development"
  | "testing"
  | "delivered"
  | "paused"
  | "cancelled";

export type Priority = "low" | "normal" | "high";
export type PaymentStatus = "unpaid" | "deposit" | "paid";
export type Currency = "PLN" | "EUR" | "USD";

export type Product = {
  id: string;
  client_id: string | null;
  name: string;
  category: string | null;
  description: string | null;
  status: ProductStatus;
  progress: number;
  priority: Priority;
  languages: string[];
  technologies: string[];
  team: TeamMember[];
  price: number | null;
  deposit: number | null;
  currency: Currency;
  payment_status: PaymentStatus;
  start_date: string | null;
  deadline: string | null;
  delivered_at: string | null;
  repo_url: string | null;
  preview_url: string | null;
  download_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Client = {
  id: string;
  username: string;
  display_name: string | null;
  email: string | null;
  avatar_url: string | null;
  discord_id: string | null;
  google_id: string | null;
  session_version: number;
  created_at: string;
};

export type Note = {
  id: string;
  product_id: string;
  parent_id: string | null;
  author: "client" | "admin";
  body: string;
  created_at: string;
};

export type ProductUpdate = {
  id: string;
  product_id: string;
  title: string;
  body: string | null;
  created_at: string;
};

export type TicketStatus = "open" | "answered" | "closed";

export type Ticket = {
  id: string;
  client_id: string;
  product_id: string | null;
  subject: string;
  status: TicketStatus;
  created_at: string;
  updated_at: string;
};

export type TicketMessage = {
  id: string;
  ticket_id: string;
  author: "client" | "admin";
  body: string;
  created_at: string;
};

export type FormState = { error?: string; ok?: string } | undefined;
