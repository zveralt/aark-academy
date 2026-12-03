-- Aark's backend inside the shared Supabase project (Offduty Storefront), isolated the same way
-- as Veritas: aark_-prefixed tables, RLS on, no anon/authenticated access, service_role only.
-- Creates new objects only; nothing else in the project is altered.

create table if not exists public.aark_inquiry_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) between 5 and 120),
  phone text,
  topic text not null check (topic in ('admissions', 'programs', 'portal', 'general')),
  program text,
  message text not null check (char_length(message) between 20 and 2000),
  lms_username text,
  source text not null default 'website_form',
  created_at timestamptz not null default now()
);

alter table public.aark_inquiry_leads enable row level security;
revoke all on table public.aark_inquiry_leads from anon, authenticated;

create table if not exists public.aark_rate_limit_buckets (
  bucket_key text primary key,
  count integer not null default 1 check (count > 0),
  reset_at timestamptz not null
);

alter table public.aark_rate_limit_buckets enable row level security;
revoke all on table public.aark_rate_limit_buckets from anon, authenticated;

create or replace function public.aark_check_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
returns table(ok boolean, remaining integer, retry_after_sec integer)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_reset timestamptz;
  v_count integer;
  v_window interval := make_interval(secs => p_window_seconds);
begin
  if p_limit < 1 or p_window_seconds < 1 then
    raise exception 'Invalid rate limit configuration';
  end if;

  insert into public.aark_rate_limit_buckets (bucket_key, count, reset_at)
  values (p_key, 1, v_now + v_window)
  on conflict (bucket_key) do update set
    count = case
      when public.aark_rate_limit_buckets.reset_at <= v_now then 1
      else public.aark_rate_limit_buckets.count + 1
    end,
    reset_at = case
      when public.aark_rate_limit_buckets.reset_at <= v_now then v_now + v_window
      else public.aark_rate_limit_buckets.reset_at
    end
  returning public.aark_rate_limit_buckets.count, public.aark_rate_limit_buckets.reset_at
  into v_count, v_reset;

  if v_count > p_limit then
    ok := false;
    remaining := 0;
    retry_after_sec := greatest(1, ceil(extract(epoch from (v_reset - v_now)))::integer);
  else
    ok := true;
    remaining := greatest(0, p_limit - v_count);
    retry_after_sec := 0;
  end if;

  return next;
end;
$$;

revoke all on function public.aark_check_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.aark_check_rate_limit(text, integer, integer) to service_role;

create index if not exists aark_rate_limit_buckets_reset_at_idx
  on public.aark_rate_limit_buckets (reset_at);
create index if not exists aark_inquiry_leads_created_at_idx
  on public.aark_inquiry_leads (created_at desc);

create policy aark_inquiry_leads_service_role
  on public.aark_inquiry_leads
  for all to service_role using (true) with check (true);

create policy aark_rate_limit_buckets_service_role
  on public.aark_rate_limit_buckets
  for all to service_role using (true) with check (true);
