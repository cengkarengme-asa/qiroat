create table if not exists public.pesan (
  id uuid primary key,
  dibuat timestamptz not null default now(),
  teks text,
  berkas text,
  nama text,
  tipe text,
  balas uuid
);
alter table public.pesan enable row level security;
grant select, insert, update, delete on public.pesan to authenticated;
create policy "pemilik pesan" on public.pesan for all to authenticated
  using (auth.jwt()->>'email' = 'qiroat@example.com')
  with check (auth.jwt()->>'email' = 'qiroat@example.com');

insert into storage.buckets (id, name, public) values ('qiroat','qiroat',false)
  on conflict (id) do nothing;
create policy "pemilik berkas" on storage.objects for all to authenticated
  using (bucket_id = 'qiroat' and auth.jwt()->>'email' = 'qiroat@example.com')
  with check (bucket_id = 'qiroat' and auth.jwt()->>'email' = 'qiroat@example.com');
