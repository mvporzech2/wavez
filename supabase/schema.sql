create extension if not exists pgcrypto;

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  username text not null unique check (username ~ '^[a-z0-9._-]{3,32}$'),
  password_hash text,
  display_name text,
  email text,
  avatar_url text,
  discord_id text unique,
  google_id text unique,
  last_login_at timestamptz,
  session_version integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists clients_email_idx on public.clients(email);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete set null,
  name text not null,
  category text,
  description text,
  status text not null default 'pending' check (status in ('pending','analysis','design','development','testing','delivered','paused','cancelled')),
  progress integer not null default 0 check (progress between 0 and 100),
  priority text not null default 'normal' check (priority in ('low','normal','high')),
  languages text[] not null default '{}',
  technologies text[] not null default '{}',
  team jsonb not null default '[]'::jsonb,
  price numeric(12,2),
  deposit numeric(12,2),
  currency text not null default 'PLN' check (currency in ('PLN','EUR','USD')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','deposit','paid')),
  start_date date,
  deadline date,
  delivered_at date,
  repo_url text,
  preview_url text,
  download_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_client_idx on public.products(client_id);
create index if not exists products_status_idx on public.products(status);

create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  used_by uuid references public.clients(id) on delete set null,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists invites_product_idx on public.invites(product_id);

create table if not exists public.product_notes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  parent_id uuid references public.product_notes(id) on delete cascade,
  author text not null check (author in ('client','admin')),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index if not exists product_notes_product_idx on public.product_notes(product_id);
create index if not exists product_notes_parent_idx on public.product_notes(parent_id);

create table if not exists public.product_updates (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  title text not null,
  body text,
  created_at timestamptz not null default now()
);

create index if not exists product_updates_product_idx on public.product_updates(product_id);

create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  subject text not null check (char_length(subject) between 1 and 160),
  status text not null default 'open' check (status in ('open','answered','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tickets_client_idx on public.tickets(client_id);
create index if not exists tickets_status_idx on public.tickets(status);

create table if not exists public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  author text not null check (author in ('client','admin')),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index if not exists ticket_messages_ticket_idx on public.ticket_messages(ticket_id, created_at);

alter table public.clients enable row level security;
alter table public.products enable row level security;
alter table public.invites enable row level security;
alter table public.product_notes enable row level security;
alter table public.product_updates enable row level security;
alter table public.tickets enable row level security;
alter table public.ticket_messages enable row level security;

create or replace function public.claim_invite(p_token_hash text, p_client_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite public.invites%rowtype;
begin
  select * into v_invite from public.invites where token_hash = p_token_hash for update;
  if not found or v_invite.used_at is not null or v_invite.revoked or v_invite.expires_at < now() then
    raise exception 'INVITE_INVALID';
  end if;
  if not exists (select 1 from public.clients where id = p_client_id) then
    raise exception 'CLIENT_INVALID';
  end if;
  update public.products set client_id = p_client_id, updated_at = now()
    where id = v_invite.product_id and client_id is null;
  if not found then
    raise exception 'INVITE_INVALID';
  end if;
  update public.invites set used_at = now(), used_by = p_client_id where id = v_invite.id;
  update public.invites set revoked = true where product_id = v_invite.product_id and id <> v_invite.id and used_at is null;
  return v_invite.product_id;
end;
$$;

revoke all on function public.claim_invite(text, uuid) from public, anon, authenticated;
grant execute on function public.claim_invite(text, uuid) to service_role;
