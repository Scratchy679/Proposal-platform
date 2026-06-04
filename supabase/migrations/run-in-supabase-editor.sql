-- ============================================================
-- Run this entire script in the Supabase SQL Editor:
-- https://supabase.com/dashboard/project/fkfuhtzuihhwjnxgddnh/sql/new
-- ============================================================

-- 1. Enable RLS on proposals
alter table public.proposals enable row level security;

-- 2. Owner policies (safe to re-run — DROP IF EXISTS first)
drop policy if exists "owners_select_own" on public.proposals;
drop policy if exists "owners_insert_own" on public.proposals;
drop policy if exists "owners_update_own" on public.proposals;
drop policy if exists "owners_delete_own" on public.proposals;

create policy "owners_select_own"
  on public.proposals for select
  using (auth.uid() = user_id);

create policy "owners_insert_own"
  on public.proposals for insert
  with check (auth.uid() = user_id);

create policy "owners_update_own"
  on public.proposals for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "owners_delete_own"
  on public.proposals for delete
  using (auth.uid() = user_id);

-- 3. Public-safe RPC — returns only non-sensitive columns for sent/signed/paid proposals
create or replace function public.get_public_proposal(p_id uuid)
returns table (
  id            uuid,
  title         text,
  client_name   text,
  amount_cents  integer,
  currency      text,
  content       text,
  status        text
)
language sql
security definer
set search_path = public
as $$
  select
    id,
    title,
    client_name,
    amount_cents,
    currency,
    content,
    status::text
  from public.proposals
  where id = p_id
    and status in ('sent', 'signed', 'paid');
$$;

grant execute on function public.get_public_proposal(uuid) to anon, authenticated;

-- 4. Storage bucket for PDFs (private)
insert into storage.buckets (id, name, public)
values ('proposal-pdfs', 'proposal-pdfs', false)
on conflict (id) do nothing;

-- 5. Verify
select 'RLS enabled:', rowsecurity from pg_tables where tablename = 'proposals' and schemaname = 'public';
select 'RPC exists:', routine_name from information_schema.routines where routine_name = 'get_public_proposal';
select 'Bucket exists:', id from storage.buckets where id = 'proposal-pdfs';
