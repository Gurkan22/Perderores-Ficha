create table if not exists public.creatures (
 owner_id uuid not null references auth.users(id) on delete cascade,
 id uuid not null,
 data jsonb not null,
 updated_at timestamptz not null default now(),
 primary key(owner_id,id)
);
alter table public.creatures enable row level security;
revoke all on public.creatures from public,anon;
grant select,insert,update,delete on public.creatures to authenticated;
drop policy if exists "creatures_owner" on public.creatures;
create policy "creatures_owner" on public.creatures for all to authenticated
using (owner_id=auth.uid()) with check(owner_id=auth.uid());
