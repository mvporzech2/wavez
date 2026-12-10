alter table public.product_notes add column if not exists parent_id uuid references public.product_notes(id) on delete cascade;
create index if not exists product_notes_parent_idx on public.product_notes(parent_id);
