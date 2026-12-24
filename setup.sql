-- Run in a fresh personal Supabase project, as the project owner.
begin;
create table if not exists public.setflow_states (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision integer not null check (revision > 0),
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=2000000)
);
alter table public.setflow_states enable row level security;
revoke all on public.setflow_states from public, anon, authenticated;
grant select, insert on public.setflow_states to authenticated;
grant update (revision,payload) on public.setflow_states to authenticated;
drop policy if exists own_state on public.setflow_states;
create policy own_state on public.setflow_states for all to authenticated
 using ((select auth.uid()) = user_id)
 with check ((select auth.uid()) = user_id);
commit;
