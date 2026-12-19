-- Perdedores: habilita eventos PostgreSQL Realtime para fichas.
-- Necessário para assinaturas em public.characters; não altera dados nem RLS.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'characters'
  ) then
    alter publication supabase_realtime add table public.characters;
  end if;
end $$;
