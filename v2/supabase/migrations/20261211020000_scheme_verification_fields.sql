-- Track sync/verification state (autopilot sync script updates these)
alter table public.schemes
  add column if not exists content_hash text,
  add column if not exists last_checked_at timestamptz,
  add column if not exists last_changed_at timestamptz,
  add column if not exists verification_status text not null default 'imported';

create index if not exists idx_schemes_content_hash on public.schemes(content_hash);
create index if not exists idx_schemes_last_checked on public.schemes(last_checked_at desc);
