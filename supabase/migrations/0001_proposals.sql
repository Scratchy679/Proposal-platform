-- Proposal status enum
create type proposal_status as enum ('draft', 'sent', 'signed', 'paid');

-- updated_at trigger function
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- proposals table
create table public.proposals (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users(id) on delete cascade,
  title             text not null,
  client_name       text not null,
  client_email      text not null,
  amount_cents      integer not null check (amount_cents >= 0),
  currency          text not null default 'usd' check (char_length(currency) = 3),
  content           text not null default '',
  status            proposal_status not null default 'draft',
  signature_data    text,
  stripe_session_id text,
  pdf_url           text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  signed_at         timestamptz,
  paid_at           timestamptz
);

create index proposals_user_id_idx
  on public.proposals (user_id, created_at desc);

create unique index proposals_stripe_session_id_idx
  on public.proposals (stripe_session_id)
  where stripe_session_id is not null;

create trigger proposals_set_updated_at
  before update on public.proposals
  for each row execute function public.set_updated_at();
