-- Perdedores — Ficha e Mesa
-- Execute este arquivo inteiro no Supabase > SQL Editor > New query.
-- O frontend usa apenas a publishable/anon key. A proteção real fica nas políticas RLS.

begin;

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  apelido text not null default 'Jogador' check (char_length(apelido) <= 32),
  foto text,
  icone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- A ficha atual é armazenada como JSONB para preservar todos os campos V11
-- sem precisar remodelar os atributos internos do PDF.
create table if not exists public.characters (
  id text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Personagem sem nome',
  data jsonb not null default '{}'::jsonb,
  summary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, id)
);
create index if not exists characters_owner_updated_idx on public.characters(owner_id, updated_at desc);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  invite_code text not null check (invite_code ~ '^[A-Z0-9]{6}$'),
  name text not null default 'Nova mesa' check (char_length(name) <= 48),
  is_public boolean not null default false,
  -- Guarda o estado completo da mesa de combate já usado pelo frontend.
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, invite_code),
  unique (invite_code)
);
create index if not exists campaigns_owner_updated_idx on public.campaigns(owner_id, updated_at desc);
create index if not exists campaigns_public_idx on public.campaigns(is_public) where is_public = true;

create table if not exists public.campaign_members (
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'player' check (role in ('player', 'spectator')),
  joined_at timestamptz not null default now(),
  primary key (campaign_id, user_id)
);
create index if not exists campaign_members_user_idx on public.campaign_members(user_id);

-- Documentos auxiliares usados pelo motor de combate legado (jogos, histórico e PJ).
create table if not exists public.rpg_documents (
  owner_id uuid not null references auth.users(id) on delete cascade,
  path text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (owner_id, path)
);
create index if not exists rpg_documents_path_idx on public.rpg_documents(path);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at before update on public.profiles
for each row execute function public.touch_updated_at();
drop trigger if exists characters_touch_updated_at on public.characters;
create trigger characters_touch_updated_at before update on public.characters
for each row execute function public.touch_updated_at();
drop trigger if exists campaigns_touch_updated_at on public.campaigns;
create trigger campaigns_touch_updated_at before update on public.campaigns
for each row execute function public.touch_updated_at();
drop trigger if exists documents_touch_updated_at on public.rpg_documents;
create trigger documents_touch_updated_at before update on public.rpg_documents
for each row execute function public.touch_updated_at();

create or replace function public.create_profile_for_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  nickname text;
begin
  nickname := coalesce(nullif(new.raw_user_meta_data->>'nickname', ''), split_part(coalesce(new.email, 'jogador'), '@', 1));
  insert into public.profiles (id, apelido) values (new.id, left(nickname, 32))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users
for each row execute function public.create_profile_for_new_user();

create or replace function public.is_campaign_member(target_campaign uuid, target_user uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.campaign_members cm
    where cm.campaign_id = target_campaign and cm.user_id = target_user
  );
$$;

create or replace function public.is_campaign_owner(target_campaign uuid, target_user uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.campaigns c
    where c.id = target_campaign and c.owner_id = target_user
  );
$$;

-- Entrar por código é feito por RPC para que mesas privadas possam ser acessadas
-- sem liberar a leitura pública de seus dados antes da validação do convite.
create or replace function public.join_campaign(p_master_id uuid, p_invite_code text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  found_campaign public.campaigns;
begin
  if auth.uid() is null then raise exception 'Faça login para entrar em uma mesa.'; end if;
  select * into found_campaign from public.campaigns
  where owner_id = p_master_id and invite_code = upper(trim(p_invite_code));
  if not found then raise exception 'Mesa não encontrada ou código inválido.'; end if;
  insert into public.campaign_members (campaign_id, user_id, role)
  values (found_campaign.id, auth.uid(), 'player')
  on conflict (campaign_id, user_id) do nothing;
  return found_campaign.id;
end;
$$;
revoke all on function public.join_campaign(uuid, text) from public;
grant execute on function public.join_campaign(uuid, text) to authenticated;

-- Permite localizar uma mesa pelo código de convite sem abrir a leitura
-- irrestrita de mesas privadas. O código funciona como convite compartilhável.
create or replace function public.find_campaign_by_code(p_invite_code text)
returns table(owner_id uuid, invite_code text, name text)
language sql stable security definer set search_path = '' as $$
  select c.owner_id, c.invite_code, c.name
  from public.campaigns c
  where c.invite_code = upper(trim(p_invite_code))
  limit 1;
$$;
revoke all on function public.find_campaign_by_code(text) from public;
grant execute on function public.find_campaign_by_code(text) to authenticated;

alter table public.profiles enable row level security;
alter table public.characters enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_members enable row level security;
alter table public.rpg_documents enable row level security;

-- Privilégios de API para usuários autenticados; RLS decide quais linhas cada um pode acessar.
grant usage on schema public to authenticated;
revoke all on public.profiles, public.characters, public.campaigns,
  public.campaign_members, public.rpg_documents from anon;
grant select, insert, update, delete on public.profiles, public.characters,
  public.campaigns, public.rpg_documents to authenticated;
grant select, delete on public.campaign_members to authenticated;
grant execute on function public.is_campaign_member(uuid, uuid) to authenticated;
grant execute on function public.is_campaign_owner(uuid, uuid) to authenticated;

drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated" on public.profiles
for select to authenticated using (true);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
for insert to authenticated with check (id = auth.uid());
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles
for delete to authenticated using (id = auth.uid());

drop policy if exists "characters_select_own" on public.characters;
create policy "characters_select_own" on public.characters
for select to authenticated using (owner_id = auth.uid());
drop policy if exists "characters_insert_own" on public.characters;
create policy "characters_insert_own" on public.characters
for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists "characters_update_own" on public.characters;
create policy "characters_update_own" on public.characters
for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists "characters_delete_own" on public.characters;
create policy "characters_delete_own" on public.characters
for delete to authenticated using (owner_id = auth.uid());

drop policy if exists "campaigns_select_visible" on public.campaigns;
create policy "campaigns_select_visible" on public.campaigns
for select to authenticated using (owner_id = auth.uid() or is_public or public.is_campaign_member(id));
drop policy if exists "campaigns_insert_owner" on public.campaigns;
create policy "campaigns_insert_owner" on public.campaigns
for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists "campaigns_update_owner" on public.campaigns;
create policy "campaigns_update_owner" on public.campaigns
for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists "campaigns_delete_owner" on public.campaigns;
create policy "campaigns_delete_owner" on public.campaigns
for delete to authenticated using (owner_id = auth.uid());

drop policy if exists "campaign_members_select_self_or_master" on public.campaign_members;
create policy "campaign_members_select_self_or_master" on public.campaign_members
for select to authenticated using (user_id = auth.uid() or public.is_campaign_owner(campaign_id));
drop policy if exists "campaign_members_delete_self_or_master" on public.campaign_members;
create policy "campaign_members_delete_self_or_master" on public.campaign_members
for delete to authenticated using (user_id = auth.uid() or public.is_campaign_owner(campaign_id));

-- Leitura: dono dos documentos, ou mestre consultando os documentos jogos/{jogador}
-- de pessoas que participam de uma de suas mesas. Escrita: dono do documento;
-- o mestre também pode atualizar PJ de um membro da própria mesa.
drop policy if exists "rpg_documents_select_owner_or_master" on public.rpg_documents;
create policy "rpg_documents_select_owner_or_master" on public.rpg_documents
for select to authenticated using (
  owner_id = auth.uid()
  or (
    (path like 'jogos/%' or path like 'pj/%')
    and exists (
      select 1 from public.campaign_members cm
      join public.campaigns c on c.id = cm.campaign_id
      where cm.user_id::text = split_part(path, '/', 2)
        and c.owner_id = auth.uid()
    )
  )
);
drop policy if exists "rpg_documents_insert_owner_or_master" on public.rpg_documents;
create policy "rpg_documents_insert_owner_or_master" on public.rpg_documents
for insert to authenticated with check (
  owner_id = auth.uid()
  or (
    path like 'pj/%'
    and exists (
      select 1 from public.campaign_members cm
      join public.campaigns c on c.id = cm.campaign_id
      where cm.user_id::text = split_part(path, '/', 2)
        and c.owner_id = auth.uid()
    )
  )
);
drop policy if exists "rpg_documents_update_owner_or_master" on public.rpg_documents;
create policy "rpg_documents_update_owner_or_master" on public.rpg_documents
for update to authenticated using (
  owner_id = auth.uid()
  or (
    path like 'pj/%'
    and exists (
      select 1 from public.campaign_members cm
      join public.campaigns c on c.id = cm.campaign_id
      where cm.user_id::text = split_part(path, '/', 2)
        and c.owner_id = auth.uid()
    )
  )
) with check (
  owner_id = auth.uid()
  or (
    path like 'pj/%'
    and exists (
      select 1 from public.campaign_members cm
      join public.campaigns c on c.id = cm.campaign_id
      where cm.user_id::text = split_part(path, '/', 2)
        and c.owner_id = auth.uid()
    )
  )
);
drop policy if exists "rpg_documents_delete_owner" on public.rpg_documents;
create policy "rpg_documents_delete_owner" on public.rpg_documents
for delete to authenticated using (owner_id = auth.uid());

-- Realtime para estado de mesas, documentos de jogadores e fichas.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public' and tablename = 'characters'
  ) then
    alter publication supabase_realtime add table public.characters;
  end if;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.campaigns;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.rpg_documents;
exception when duplicate_object then null;
end $$;

-- Canais privados: somente o mestre e membros da mesa recebem/enviam eventos.
-- O tópico usado pelo frontend é mesa-{codigo_de_convite}.
drop policy if exists "mesa_channel_receive_members" on realtime.messages;
create policy "mesa_channel_receive_members" on realtime.messages
for select to authenticated using (
  exists (
    select 1 from public.campaigns c
    where c.invite_code = split_part(realtime.topic(), 'mesa-', 2)
      and (c.owner_id = auth.uid() or public.is_campaign_member(c.id))
  )
);
drop policy if exists "mesa_channel_send_members" on realtime.messages;
create policy "mesa_channel_send_members" on realtime.messages
for insert to authenticated with check (
  exists (
    select 1 from public.campaigns c
    where c.invite_code = split_part(realtime.topic(), 'mesa-', 2)
      and (c.owner_id = auth.uid() or public.is_campaign_member(c.id))
  )
);

commit;
