-- Enable RLS
alter table public.proposals enable row level security;

-- Owner policies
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

-- Public-safe RPC: anon callers never touch the base table directly.
-- Returns only non-sensitive columns for sent/signed/paid proposals.
create or replace function public.get_public_proposal(p_id uuid)
returns table (
  id            uuid,
  title         text,
  client_name   text,
  amount_cents  integer,
  currency      text,
  content       text,
  status        proposal_status
)
language sql
security definer
set search_path = public
as $$
  select id, title, client_name, amount_cents, currency, content, status
  from public.proposals
  where id = p_id
    and status in ('sent', 'signed', 'paid');
$$;

grant execute on function public.get_public_proposal(uuid) to anon, authenticated;
