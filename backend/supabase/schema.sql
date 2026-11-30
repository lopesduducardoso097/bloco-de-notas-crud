create extension if not exists pgcrypto;

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notes_content_length check (char_length(content) <= 8000)
);

alter table public.notes enable row level security;
grant select, insert, update, delete on public.notes to anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'notes' and policyname = 'public notes catalog'
  ) then
    create policy "public notes catalog" on public.notes
      for all to anon, authenticated using (true) with check (true);
  end if;
end
$$;
