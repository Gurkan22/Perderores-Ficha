-- Perdedores R16 · Biblioteca de contos e HQs
-- Rode uma vez no SQL Editor do Supabase. Pode rodar de novo sem problema.
-- Cria: tabelas lib_historias e lib_capitulos, e o bucket público "biblioteca".
-- Qualquer pessoa lê. Quem tem conta publica. Só o autor edita ou apaga o que é dele.

create table if not exists public.lib_historias (
  id uuid primary key default gen_random_uuid(),
  autor uuid not null default auth.uid() references auth.users(id) on delete cascade,
  autor_nome text not null default '' check (char_length(autor_nome) <= 60),
  campanha text not null check (char_length(btrim(campanha)) between 1 and 80),
  titulo text not null check (char_length(btrim(titulo)) between 1 and 120),
  tipo text not null check (tipo in ('conto', 'hq')),
  sinopse text not null default '' check (char_length(sinopse) <= 1500),
  banner text check (banner is null or char_length(banner) <= 300),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table if not exists public.lib_capitulos (
  id uuid primary key default gen_random_uuid(),
  historia uuid not null references public.lib_historias(id) on delete cascade,
  autor uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ordem integer not null default 1 check (ordem between 1 and 9999),
  titulo text not null check (char_length(btrim(titulo)) between 1 and 120),
  texto text not null default '' check (char_length(texto) <= 200000),
  imagem text check (imagem is null or char_length(imagem) <= 300),
  pdf text check (pdf is null or char_length(pdf) <= 300),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index if not exists lib_historias_campanha_idx on public.lib_historias (campanha);
create index if not exists lib_capitulos_historia_idx on public.lib_capitulos (historia, ordem);

alter table public.lib_historias enable row level security;
alter table public.lib_capitulos enable row level security;

grant select on public.lib_historias, public.lib_capitulos to anon, authenticated;
grant insert, update, delete on public.lib_historias, public.lib_capitulos to authenticated;

drop policy if exists "lib_historias_ler" on public.lib_historias;
create policy "lib_historias_ler" on public.lib_historias
  for select to anon, authenticated using (true);

drop policy if exists "lib_historias_criar" on public.lib_historias;
create policy "lib_historias_criar" on public.lib_historias
  for insert to authenticated with check (autor = (select auth.uid()));

drop policy if exists "lib_historias_editar" on public.lib_historias;
create policy "lib_historias_editar" on public.lib_historias
  for update to authenticated using (autor = (select auth.uid())) with check (autor = (select auth.uid()));

drop policy if exists "lib_historias_apagar" on public.lib_historias;
create policy "lib_historias_apagar" on public.lib_historias
  for delete to authenticated using (autor = (select auth.uid()));

drop policy if exists "lib_capitulos_ler" on public.lib_capitulos;
create policy "lib_capitulos_ler" on public.lib_capitulos
  for select to anon, authenticated using (true);

-- Só o autor da história adiciona capítulos nela.
drop policy if exists "lib_capitulos_criar" on public.lib_capitulos;
create policy "lib_capitulos_criar" on public.lib_capitulos
  for insert to authenticated with check (
    autor = (select auth.uid())
    and exists (select 1 from public.lib_historias h where h.id = historia and h.autor = (select auth.uid()))
  );

drop policy if exists "lib_capitulos_editar" on public.lib_capitulos;
create policy "lib_capitulos_editar" on public.lib_capitulos
  for update to authenticated using (autor = (select auth.uid())) with check (autor = (select auth.uid()));

drop policy if exists "lib_capitulos_apagar" on public.lib_capitulos;
create policy "lib_capitulos_apagar" on public.lib_capitulos
  for delete to authenticated using (autor = (select auth.uid()));

-- Mantém atualizado_em em dia e sobe a história para o topo quando um capítulo muda.
create or replace function public.lib_tocar() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'lib_historias' then
    new.atualizado_em := now();
    return new;
  end if;
  if tg_op <> 'DELETE' then new.atualizado_em := now(); end if;
  update public.lib_historias set atualizado_em = now()
   where id = coalesce(new.historia, old.historia);
  return coalesce(new, old);
end $$;

drop trigger if exists lib_historias_tocar on public.lib_historias;
create trigger lib_historias_tocar before update on public.lib_historias
  for each row execute function public.lib_tocar();

drop trigger if exists lib_capitulos_tocar on public.lib_capitulos;
create trigger lib_capitulos_tocar before insert or update on public.lib_capitulos
  for each row execute function public.lib_tocar();

drop trigger if exists lib_capitulos_tocar_del on public.lib_capitulos;
create trigger lib_capitulos_tocar_del after delete on public.lib_capitulos
  for each row execute function public.lib_tocar();

-- Arquivos: bucket público (leitura por link). Cada pessoa só grava na própria pasta (<id da conta>/...).
-- 50 MB por arquivo é o máximo do plano gratuito do Supabase.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('biblioteca', 'biblioteca', true, 52428800,
        array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "biblioteca_enviar" on storage.objects;
create policy "biblioteca_enviar" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'biblioteca' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "biblioteca_ver_proprios" on storage.objects;
create policy "biblioteca_ver_proprios" on storage.objects
  for select to authenticated
  using (bucket_id = 'biblioteca' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "biblioteca_trocar" on storage.objects;
create policy "biblioteca_trocar" on storage.objects
  for update to authenticated
  using (bucket_id = 'biblioteca' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "biblioteca_apagar" on storage.objects;
create policy "biblioteca_apagar" on storage.objects
  for delete to authenticated
  using (bucket_id = 'biblioteca' and (storage.foldername(name))[1] = (select auth.uid())::text);
