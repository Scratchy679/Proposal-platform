-- Private bucket for generated PDFs
-- Only accessible via service_role (signed URLs generated server-side)
insert into storage.buckets (id, name, public)
values ('proposal-pdfs', 'proposal-pdfs', false)
on conflict (id) do nothing;
