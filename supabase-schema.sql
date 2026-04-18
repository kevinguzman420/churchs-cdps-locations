create extension if not exists "uuid-ossp";

create table groups (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  address     text,
  details     text,
  schedule    text not null,
  lat         double precision not null,
  lng         double precision not null,
  icon        text not null default 'home',
  created_at  timestamptz not null default now()
);

-- Allow public read and write (adjust with RLS later)
alter table groups enable row level security;

create policy "Public read" on groups for select using (true);
create policy "Public insert" on groups for insert with check (true);
create policy "Public delete" on groups for delete using (true);
