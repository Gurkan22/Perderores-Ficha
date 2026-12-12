-- Perdedores: associação segura de jogadores à campanha e autorização dos canais privados.
-- Idempotente: pode ser executada mais de uma vez. Não altera fichas nem campanhas existentes.

begin;

create table if not exists public.campaign_members (
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'player' check (role in ('player', 'spectator')),
  joined_at timestamptz not null default now(),
  primary key (campaign_id, user_id)
);

create index if not exists campaign_members_user_idx
  on public.campaign_members(user_id);

alter table public.campaign_members enable row level security;
grant usage on schema public to authenticated;
grant select, delete on public.campaign_members to authenticated;

-- Helpers SECURITY DEFINER evitam recursão de RLS ao verificar associação.
create or replace function public.is_campaign_member(
  target_campaign uuid,
  target_user uuid default auth.uid()
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.campaign_members cm
    where cm.campaign_id = target_campaign
      and cm.user_id = target_user
  );
$$;

create or replace function public.is_campaign_owner(
  target_campaign uuid,
  target_user uuid default auth.uid()
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.campaigns c
    where c.id = target_campaign
      and c.owner_id = target_user
  );
$$;

revoke all on function public.is_campaign_member(uuid, uuid) from public;
revoke all on function public.is_campaign_owner(uuid, uuid) from public;
grant execute on function public.is_campaign_member(uuid, uuid) to authenticated;
grant execute on function public.is_campaign_owner(uuid, uuid) to authenticated;

-- O jogador só consegue consultar a própria associação.
-- O mestre consegue consultar os membros das próprias campanhas.
drop policy if exists "campaign_members_select_self_or_master"
  on public.campaign_members;
create policy "campaign_members_select_self_or_master"
  on public.campaign_members
  for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_campaign_owner(campaign_id)
  );

drop policy if exists "campaign_members_delete_self_or_master"
  on public.campaign_members;
create policy "campaign_members_delete_self_or_master"
  on public.campaign_members
  for delete to authenticated
  using (
    user_id = auth.uid()
    or public.is_campaign_owner(campaign_id)
  );

-- A entrada é feita exclusivamente por RPC. Não concedemos INSERT direto
-- em campaign_members para o cliente do navegador.
create or replace function public.join_campaign(
  p_master_id uuid,
  p_invite_code text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  found_campaign public.campaigns;
begin
  if auth.uid() is null then
    raise exception 'Faça login para entrar em uma mesa.';
  end if;

  select *
    into found_campaign
  from public.campaigns
  where owner_id = p_master_id
    and invite_code = upper(trim(p_invite_code));

  if not found then
    raise exception 'Mesa não encontrada ou código inválido.';
  end if;

  insert into public.campaign_members (campaign_id, user_id, role)
  values (found_campaign.id, auth.uid(), 'player')
  on conflict (campaign_id, user_id) do nothing;

  return found_campaign.id;
end;
$$;

revoke all on function public.join_campaign(uuid, text) from public;
grant execute on function public.join_campaign(uuid, text) to authenticated;

-- Autoriza Broadcast/Presence no tópico mesa-{invite_code} somente para mestre e membros.
-- RLS já é habilitado e administrado pelo Supabase em realtime.messages.
-- Não executar ALTER TABLE nessa tabela gerenciada; apenas criar as políticas abaixo.

drop policy if exists "mesa_channel_receive_members" on realtime.messages;
create policy "mesa_channel_receive_members"
  on realtime.messages
  for select to authenticated
  using (
    exists (
      select 1
      from public.campaigns c
      where c.invite_code = split_part(realtime.topic(), 'mesa-', 2)
        and (
          c.owner_id = auth.uid()
          or public.is_campaign_member(c.id)
        )
    )
  );

drop policy if exists "mesa_channel_send_members" on realtime.messages;
create policy "mesa_channel_send_members"
  on realtime.messages
  for insert to authenticated
  with check (
    exists (
      select 1
      from public.campaigns c
      where c.invite_code = split_part(realtime.topic(), 'mesa-', 2)
        and (
          c.owner_id = auth.uid()
          or public.is_campaign_member(c.id)
        )
    )
  );

-- Os snapshots de campanhas e documentos dos jogadores também dependem
-- destas tabelas estarem na publicação supabase_realtime.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'campaigns'
  ) then
    alter publication supabase_realtime add table public.campaigns;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'rpg_documents'
  ) then
    alter publication supabase_realtime add table public.rpg_documents;
  end if;
end;
$$;

commit;
