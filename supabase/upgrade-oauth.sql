-- WaveZ: logowanie przez Discord i Google.
-- Uruchom raz w Supabase (SQL Editor) na istniejącej bazie.

alter table public.clients alter column password_hash drop not null;
alter table public.clients add column if not exists discord_id text unique;
alter table public.clients add column if not exists google_id text unique;
alter table public.clients add column if not exists avatar_url text;
alter table public.clients add column if not exists last_login_at timestamptz;

update public.clients set email = lower(email) where email is not null and email <> lower(email);
create index if not exists clients_email_idx on public.clients(email);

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
