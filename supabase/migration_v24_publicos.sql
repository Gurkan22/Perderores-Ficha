-- Perdedores V24 · personagens publicados pelos jogadores ("Da comunidade" nas Fichas prontas)
-- Rode uma vez no Supabase > SQL Editor. Pode rodar de novo sem problema.
-- Qualquer pessoa lê. Quem tem conta publica. Só o dono altera ou tira o que é dele.

create table if not exists public.public_characters (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  char_id text not null check (char_length(char_id) between 1 and 64),
  owner_name text not null default 'Jogador' check (char_length(owner_name) <= 40),
  name text not null default 'Personagem' check (char_length(name) <= 80),
  summary jsonb not null default '{}'::jsonb,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, char_id),
  check (pg_column_size(data) <= 2000000),
  check (pg_column_size(summary) <= 200000)
);
create index if not exists public_characters_updated_idx on public.public_characters (updated_at desc);

alter table public.public_characters enable row level security;
grant select on public.public_characters to anon, authenticated;
grant insert, update, delete on public.public_characters to authenticated;

drop policy if exists "public_characters_ler" on public.public_characters;
create policy "public_characters_ler" on public.public_characters
  for select to anon, authenticated using (true);

drop policy if exists "public_characters_criar" on public.public_characters;
create policy "public_characters_criar" on public.public_characters
  for insert to authenticated with check (owner_id = (select auth.uid()));

drop policy if exists "public_characters_editar" on public.public_characters;
create policy "public_characters_editar" on public.public_characters
  for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

drop policy if exists "public_characters_apagar" on public.public_characters;
create policy "public_characters_apagar" on public.public_characters
  for delete to authenticated using (owner_id = (select auth.uid()));
