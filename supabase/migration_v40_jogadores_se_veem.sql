-- V40 · Jogadores da mesma mesa se veem.
-- Antes: um jogador só lia os próprios documentos jogos/{id} e pj/{id}; só o mestre lia os dos membros.
-- Agora: quem participa de uma mesa (membro ou mestre) lê jogos/{id} e pj/{id} dos outros membros dela.
-- Escrita não muda: cada um só grava o próprio (o mestre continua podendo gravar pj/ dos membros).

create or replace function public.compartilha_mesa(p_outro text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.campaign_members alvo
    join public.campaigns c on c.id = alvo.campaign_id
    where alvo.user_id::text = p_outro
      and (
        c.owner_id = auth.uid()
        or exists (
          select 1 from public.campaign_members eu
          where eu.campaign_id = alvo.campaign_id
            and eu.user_id = auth.uid()
        )
      )
  );
$$;

revoke all on function public.compartilha_mesa(text) from public;
grant execute on function public.compartilha_mesa(text) to authenticated;

drop policy if exists "rpg_documents_select_owner_or_master" on public.rpg_documents;
create policy "rpg_documents_select_owner_or_master" on public.rpg_documents
for select to authenticated using (
  owner_id = auth.uid()
  or (
    (path like 'jogos/%' or path like 'pj/%')
    and public.compartilha_mesa(split_part(path, '/', 2))
  )
);
