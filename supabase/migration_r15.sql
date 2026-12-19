-- Perdedores R15 — segurança da mesa, perfis, listagem leve, sala autenticada e limite do assistente.
-- Idempotente: pode rodar mais de uma vez. Instalações novas já recebem tudo isto pelo schema.sql.
-- Instalações antigas: rode este arquivo inteiro no Supabase > SQL Editor.

begin;

-- ---------------------------------------------------------------------------
-- 0. Utilitários
-- ---------------------------------------------------------------------------
create or replace function public.try_num(t text)
returns numeric language plpgsql immutable set search_path = '' as $$
begin
  return t::numeric;
exception when others then
  return null;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. Bestiário (antes só existia em migration_creatures.sql)
-- ---------------------------------------------------------------------------
create table if not exists public.creatures (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (owner_id, id)
);
alter table public.creatures enable row level security;
revoke all on public.creatures from public, anon;
grant select, insert, update, delete on public.creatures to authenticated;
drop policy if exists "creatures_owner" on public.creatures;
create policy "creatures_owner" on public.creatures for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop trigger if exists creatures_touch_updated_at on public.creatures;
create trigger creatures_touch_updated_at before update on public.creatures
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- 2. Mestre lê as fichas dos jogadores das próprias mesas
--    (antes só existia em migration_characters_master_read.sql)
-- ---------------------------------------------------------------------------
drop policy if exists "characters_select_own" on public.characters;
drop policy if exists "characters_select_owner_or_master" on public.characters;
create policy "characters_select_owner_or_master" on public.characters
for select to authenticated using (
  owner_id = auth.uid()
  or exists (
    select 1 from public.campaign_members cm
    join public.campaigns c on c.id = cm.campaign_id
    where cm.user_id = characters.owner_id and c.owner_id = auth.uid()
  )
);

-- ---------------------------------------------------------------------------
-- 3. Campanhas: leitura direta só do mestre.
--    Jogadores e visitantes de mesa pública leem por get_campaign, que tira
--    dados escondidos (fases futuras de chefe, notas, números ocultos).
-- ---------------------------------------------------------------------------
drop policy if exists "campaigns_select_visible" on public.campaigns;
drop policy if exists "campaigns_select_owner" on public.campaigns;
create policy "campaigns_select_owner" on public.campaigns
for select to authenticated using (owner_id = auth.uid());

-- Troca {v, m} por porcentagem (m = 100), mantendo o desenho da barra.
create or replace function public.campaign_redact_bar(el jsonb, k text)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  m numeric := public.try_num(el -> k ->> 'm');
  v numeric := public.try_num(el -> k ->> 'v');
begin
  if jsonb_typeof(el -> k) <> 'object' or m is null or m <= 0 then
    return el;
  end if;
  return jsonb_set(el, array[k], jsonb_build_object(
    'm', 100,
    'v', round(greatest(0, least(1, coalesce(v, 0) / m)) * 100)
  ));
end;
$$;

create or replace function public.campaign_redact(d jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  hide boolean;
  out_c jsonb := '[]'::jsonb;
  el jsonb;
  m numeric;
  e numeric;
  fase integer;
  st jsonb;
  stages jsonb;
  i integer;
begin
  if d is null or jsonb_typeof(d) <> 'object' then
    return d;
  end if;
  hide := coalesce(d ->> 'ocultar', 'false') = 'true';
  -- Cópias das rodadas anteriores (voltar rodada) são só do mestre.
  d := d - 'hist';
  if jsonb_typeof(d -> 'c') = 'array' then
    for el in select value from jsonb_array_elements(d -> 'c') loop
      if jsonb_typeof(el) = 'object' and el ->> 'lado' = 'i' then
        el := el - array['baseSkills', 'orbSkills', 'orbPassive', 'notas', 'nota'];
        -- Fases do chefe: o jogador precisa da fase atual (turnos, ações e nome)
        -- para montar a ordem de iniciativa igual à do mestre. As outras fases
        -- viram objetos vazios, mantendo a contagem.
        if jsonb_typeof(el -> 'bossStages') = 'array' then
          fase := coalesce(public.try_num(el ->> 'fase')::integer, 1);
          stages := '[]'::jsonb;
          i := 0;
          for st in select value from jsonb_array_elements(el -> 'bossStages') loop
            i := i + 1;
            if i = fase and jsonb_typeof(st) = 'object' then
              stages := stages || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object(
                'turns', st -> 'turns', 'actions', st -> 'actions', 'phaseName', st -> 'phaseName')));
            else
              stages := stages || jsonb_build_array('{}'::jsonb);
            end if;
          end loop;
          el := jsonb_set(el, '{bossStages}', stages);
        end if;
        if hide then
          m := public.try_num(el -> 'hp' ->> 'm');
          e := public.try_num(el ->> 'esc');
          if m is not null and m > 0 and e is not null then
            el := jsonb_set(el, '{esc}', to_jsonb(round(greatest(0, e) / m * 100)));
          end if;
          el := public.campaign_redact_bar(el, 'hp');
          el := public.campaign_redact_bar(el, 'en');
          el := public.campaign_redact_bar(el, 'sp');
          el := public.campaign_redact_bar(el, 'pcMix');
        end if;
      end if;
      out_c := out_c || jsonb_build_array(el);
    end loop;
    d := jsonb_set(d, '{c}', out_c);
  end if;
  return d;
end;
$$;

create or replace function public.get_campaign(p_owner uuid, p_code text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  c public.campaigns;
begin
  if auth.uid() is null then
    raise exception 'Faça login para abrir a mesa.';
  end if;
  select * into c from public.campaigns
  where owner_id = p_owner and invite_code = upper(trim(p_code));
  if not found then
    return null;
  end if;
  if c.owner_id = auth.uid() then
    return c.data;
  end if;
  if not (c.is_public or public.is_campaign_member(c.id)) then
    return null;
  end if;
  return public.campaign_redact(c.data);
end;
$$;
revoke all on function public.get_campaign(uuid, text) from public;
grant execute on function public.get_campaign(uuid, text) to authenticated;

-- Lista leve para o painel inicial: uma consulta só, sem o estado do combate.
drop function if exists public.list_campaigns(uuid);
create or replace function public.list_campaigns(p_owner uuid default null)
returns table(owner_id uuid, invite_code text, name text, is_public boolean, resumo jsonb)
language sql stable security definer set search_path = '' as $$
  select c.owner_id, c.invite_code, c.name, c.is_public,
    jsonb_strip_nulls(jsonb_build_object(
      'nome', coalesce(c.data -> 'nome', to_jsonb(c.name)),
      'meta', jsonb_build_object('publica', c.is_public, 'criada', c.data -> 'meta' -> 'criada'),
      't', c.data -> 't',
      'sessao', case when jsonb_typeof(c.data -> 'sessao') = 'object' and (c.data -> 'sessao') ? 't'
                     then jsonb_build_object('t', c.data -> 'sessao' -> 't', 'nota', c.data -> 'sessao' -> 'nota') end,
      'cena', case when jsonb_typeof(c.data -> 'cena') = 'object'
                   then jsonb_build_object('cap', c.data -> 'cena' -> 'cap') end
    ))
  from public.campaigns c
  where auth.uid() is not null
    and (p_owner is null or c.owner_id = p_owner)
    and (c.owner_id = auth.uid() or c.is_public or public.is_campaign_member(c.id))
  order by c.updated_at desc;
$$;
revoke all on function public.list_campaigns(uuid) from public;
grant execute on function public.list_campaigns(uuid) to authenticated;

-- Avisa quem está na mesa que o estado mudou (o cliente busca de novo por get_campaign).
create or replace function public.campaign_notify()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin
    perform realtime.send(
      jsonb_build_object('t', floor(extract(epoch from clock_timestamp()) * 1000)),
      'campaign', 'sync:' || new.invite_code, true);
  exception when others then
    null; -- Realtime fora do ar não pode impedir o mestre de salvar.
  end;
  return null;
end;
$$;
drop trigger if exists campaigns_notify on public.campaigns;
create trigger campaigns_notify after insert or update on public.campaigns
  for each row execute function public.campaign_notify();

-- ---------------------------------------------------------------------------
-- 4. Perfis: cada um vê o próprio e os de quem divide mesa com ele
--    (e os mestres de mesas públicas). Antes, qualquer conta via todos.
-- ---------------------------------------------------------------------------
create or replace function public.can_see_profile(target uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (
    target = auth.uid()
    or exists (
      select 1 from public.campaigns c
      where c.owner_id = target and (c.is_public or public.is_campaign_member(c.id))
    )
    or exists (
      select 1 from public.campaign_members me
      join public.campaigns c on c.id = me.campaign_id
      where me.user_id = auth.uid()
        and (c.owner_id = target or exists (
          select 1 from public.campaign_members o
          where o.campaign_id = c.id and o.user_id = target))
    )
    or exists (
      select 1 from public.campaigns c
      join public.campaign_members o on o.campaign_id = c.id
      where c.owner_id = auth.uid() and o.user_id = target
    )
  );
$$;
revoke all on function public.can_see_profile(uuid) from public;
grant execute on function public.can_see_profile(uuid) to authenticated;
drop policy if exists "profiles_select_authenticated" on public.profiles;
drop policy if exists "profiles_select_related" on public.profiles;
create policy "profiles_select_related" on public.profiles
for select to authenticated using (public.can_see_profile(id));

-- ---------------------------------------------------------------------------
-- 5. Sala da mesa: o navegador não manda mais broadcast direto.
--    room_send carimba o remetente com auth.uid(), então ninguém fala em nome de outro.
-- ---------------------------------------------------------------------------
create or replace function public.room_send(p_topic text, p_event text, p_payload jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  c public.campaigns;
begin
  if auth.uid() is null then
    raise exception 'Faça login para falar na mesa.';
  end if;
  if p_topic is null or p_topic not like 'mesa-%' then
    raise exception 'Canal inválido.';
  end if;
  if p_event not in ('fx', 'pedido', 'pedido-fim', 'pj-state') then
    raise exception 'Evento inválido.';
  end if;
  if octet_length(coalesce(p_payload, '{}'::jsonb)::text) > 1048576 then
    raise exception 'Mensagem grande demais para a mesa.';
  end if;
  select * into c from public.campaigns where invite_code = substr(p_topic, 6);
  if not found or not (c.owner_id = auth.uid() or public.is_campaign_member(c.id)) then
    raise exception 'Você não participa desta mesa.' using errcode = '42501';
  end if;
  perform realtime.send(
    jsonb_build_object(
      'by', auth.uid(),
      'peer', auth.uid(),
      'mestre', c.owner_id = auth.uid(),
      'tab', p_payload -> 'tab',
      'data', p_payload -> 'data'),
    p_event, p_topic, true);
end;
$$;
revoke all on function public.room_send(text, text, jsonb) from public;
grant execute on function public.room_send(text, text, jsonb) to authenticated;

-- As políticas do Realtime consultam a mesa por uma função SECURITY DEFINER:
-- com a leitura de campaigns restrita ao mestre, uma subconsulta direta
-- não enxergaria a mesa para os jogadores.
create or replace function public.topic_access(p_topic text, p_send boolean default false)
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists (
    select 1 from public.campaigns c
    where (
        (p_topic like 'mesa-%' and c.invite_code = substr(p_topic, 6)
          and (c.owner_id = auth.uid() or public.is_campaign_member(c.id)))
     or (not p_send and p_topic like 'sync:%' and c.invite_code = substr(p_topic, 6)
          and (c.owner_id = auth.uid() or c.is_public or public.is_campaign_member(c.id)))
    )
  );
$$;
revoke all on function public.topic_access(text, boolean) from public;
grant execute on function public.topic_access(text, boolean) to authenticated;

drop policy if exists "mesa_channel_receive_members" on realtime.messages;
create policy "mesa_channel_receive_members" on realtime.messages
for select to authenticated using (public.topic_access(realtime.topic(), false));

-- Envio direto pelo navegador: só presença (quem está online).
drop policy if exists "mesa_channel_send_members" on realtime.messages;
create policy "mesa_channel_send_members" on realtime.messages
for insert to authenticated with check (
  realtime.messages.extension = 'presence'
  and public.topic_access(realtime.topic(), true)
);

-- ---------------------------------------------------------------------------
-- 6. Limite do assistente compartilhado entre instâncias da Vercel
-- ---------------------------------------------------------------------------
create table if not exists public.api_rate_hits (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists api_rate_hits_key_at_idx on public.api_rate_hits(key, at);
alter table public.api_rate_hits enable row level security;
revoke all on public.api_rate_hits from public, anon, authenticated;

create or replace function public.assistant_rate_hit(p_key text, p_max integer default 12)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  k text := coalesce('u:' || auth.uid()::text, 'ip:' || left(coalesce(p_key, 'sem-chave'), 80));
  n integer;
begin
  delete from public.api_rate_hits where at < now() - interval '5 minutes';
  select count(*) into n from public.api_rate_hits
  where key = k and at > now() - interval '1 minute';
  if n >= greatest(1, least(coalesce(p_max, 12), 120)) then
    return false;
  end if;
  insert into public.api_rate_hits(key) values (k);
  return true;
end;
$$;
revoke all on function public.assistant_rate_hit(text, integer) from public;
grant execute on function public.assistant_rate_hit(text, integer) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 7. Realtime das tabelas usadas pela mesa
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'characters') then
    alter publication supabase_realtime add table public.characters;
  end if;
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'campaigns') then
    alter publication supabase_realtime add table public.campaigns;
  end if;
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'rpg_documents') then
    alter publication supabase_realtime add table public.rpg_documents;
  end if;
end $$;

commit;
