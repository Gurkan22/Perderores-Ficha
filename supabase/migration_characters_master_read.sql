-- Perdedores: permitir que o mestre leia fichas dos jogadores que participam de suas mesas.
-- Não concede escrita nem leitura pública; cada jogador continua dono da própria ficha.
drop policy if exists "characters_select_own" on public.characters;
drop policy if exists "characters_select_owner_or_master" on public.characters;

create policy "characters_select_owner_or_master" on public.characters
for select to authenticated
using (
  owner_id = auth.uid()
  or exists (
    select 1
    from public.campaign_members cm
    join public.campaigns c on c.id = cm.campaign_id
    where cm.user_id = characters.owner_id
      and c.owner_id = auth.uid()
  )
);
