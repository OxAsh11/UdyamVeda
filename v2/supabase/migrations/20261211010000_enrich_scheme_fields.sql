alter table public.schemes
  add column if not exists who_can_apply text[] not null default '{}',
  add column if not exists benefits text[] not null default '{}',
  add column if not exists how_to_apply text[] not null default '{}',
  add column if not exists documents jsonb not null default '[]'::jsonb,
  add column if not exists faqs jsonb not null default '[]'::jsonb,
  add column if not exists funding_details text,
  add column if not exists selection_process text;
