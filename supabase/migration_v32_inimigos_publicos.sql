-- Perdedores V32 · inimigos publicados pelos mestres ("Da comunidade" em Inimigos)
-- Rode uma vez no Supabase > SQL Editor. Pode rodar de novo sem problema.
-- Qualquer pessoa lê. Quem tem conta publica. Só o dono altera ou tira o que é dele.
-- As "Anotações privadas" do inimigo nunca são publicadas.

create table if not exists public.public_creatures (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  creature_id text not null check (char_length(creature_id) between 1 and 64),
  owner_name text not null default 'Mestre' check (char_length(owner_name) <= 40),
  name text not null default 'Inimigo' check (char_length(name) <= 80),
  summary jsonb not null default '{}'::jsonb,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, creature_id),
  constraint public_creatures_tam check (pg_column_size(data) <= 2000000),
  constraint public_creatures_tam_resumo check (pg_column_size(summary) <= 50000)
);
-- fotos em alta (V33): até 2 MB por inimigo publicado
alter table public.public_creatures drop constraint if exists public_creatures_check;
alter table public.public_creatures drop constraint if exists public_creatures_check1;
alter table public.public_creatures drop constraint if exists public_creatures_tam;
alter table public.public_creatures add constraint public_creatures_tam check (pg_column_size(data) <= 2000000);
create index if not exists public_creatures_updated_idx on public.public_creatures (updated_at desc);

alter table public.public_creatures enable row level security;
grant select on public.public_creatures to anon, authenticated;
grant insert, update, delete on public.public_creatures to authenticated;

drop policy if exists "public_creatures_ler" on public.public_creatures;
create policy "public_creatures_ler" on public.public_creatures
  for select to anon, authenticated using (true);

drop policy if exists "public_creatures_criar" on public.public_creatures;
create policy "public_creatures_criar" on public.public_creatures
  for insert to authenticated with check (owner_id = (select auth.uid()));

drop policy if exists "public_creatures_editar" on public.public_creatures;
create policy "public_creatures_editar" on public.public_creatures
  for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

drop policy if exists "public_creatures_apagar" on public.public_creatures;
create policy "public_creatures_apagar" on public.public_creatures
  for delete to authenticated using (owner_id = (select auth.uid()));
