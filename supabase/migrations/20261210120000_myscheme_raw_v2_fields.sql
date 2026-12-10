-- myScheme staging mirror v2 fields (docs/seo/udyamveda-seo-strategy.md, Phase 3).
-- v1 dropped beneficiary_state, official references and the application
-- process; scripts/export_myscheme_dataset_v2.py re-exports them and
-- scripts/mvp-myscheme-import-v2.mjs loads them here. Staging only:
-- myscheme_schemes_raw stays reviewer-only under RLS (unchanged).

alter table public.myscheme_schemes_raw
  add column if not exists beneficiary_states text[] not null default '{}',
  add column if not exists state_label text,
  add column if not exists references jsonb not null default '[]'::jsonb,
  add column if not exists application_mode text,
  add column if not exists application_process_md text,
  add column if not exists application_url text,
  add column if not exists category_labels text[] not null default '{}',
  add column if not exists sub_category_labels text[] not null default '{}',
  add column if not exists benefit_type_labels text[] not null default '{}',
  add column if not exists tags_list text[] not null default '{}';

create index if not exists myscheme_schemes_raw_beneficiary_states_idx
  on public.myscheme_schemes_raw using gin (beneficiary_states);
create index if not exists myscheme_schemes_raw_category_labels_idx
  on public.myscheme_schemes_raw using gin (category_labels);
create index if not exists myscheme_schemes_raw_application_mode_idx
  on public.myscheme_schemes_raw (application_mode);
