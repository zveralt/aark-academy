create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) between 5 and 120),
  phone text,
  topic text not null check (topic in ('admissions', 'programs', 'portal', 'general')),
  program text,
  message text not null check (char_length(message) between 20 and 2000),
  created_at timestamptz not null default now()
);

alter table public.inquiries enable row level security;

revoke all on table public.inquiries from anon, authenticated;
