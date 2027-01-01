-- DESTRUCTIVE: resets the public schema on the explicitly configured target project.
-- Back up the destination project before applying this destructive schema reset.
drop schema if exists public cascade;
create schema public;
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all on schema public to postgres, service_role;
grant all on all tables in schema public to postgres, service_role;
grant all on all sequences in schema public to postgres, service_role;
grant all on all routines in schema public to postgres, service_role;
alter default privileges in schema public grant all on tables to postgres, service_role;
alter default privileges in schema public grant all on sequences to postgres, service_role;
alter default privileges in schema public grant all on routines to postgres, service_role;

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1) schemes
create table public.schemes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  page_path text generated always as ('/schemes/' || slug) stored,
  name text not null,
  short_name text,
  summary text,
  description text,
  category text not null default 'scheme',
  benefit_type text,
  benefit_amount text,
  authority text,
  coverage text not null default 'central', -- central/state
  state text,
  status text not null default 'active', -- active/upcoming/closed
  is_rolling boolean not null default false,
  opens_at date,
  closes_at date,
  official_url text,
  apply_url text,
  source_name text,
  last_verified_at timestamptz,
  seo_title text,
  seo_description text,
  tags text[] not null default '{}',
  is_published boolean not null default false,
  search_text text generated always as (
    lower(coalesce(name,'') || ' ' || coalesce(short_name,'') || ' ' || coalesce(summary,'') || ' ' || coalesce(authority,'') || ' ' || coalesce(category,'') || ' ' || coalesce(state,'') || ' ' || coalesce(benefit_type,''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index schemes_published_idx on public.schemes (is_published, status, category);
create index schemes_slug_idx on public.schemes (slug);
create index schemes_search_idx on public.schemes using gin (to_tsvector('simple', coalesce(search_text,'')));
create index schemes_tags_idx on public.schemes using gin (tags);

create trigger schemes_set_updated_at before update on public.schemes
for each row execute function public.set_updated_at();

-- 2) scheme_sources (provenance)
create table public.scheme_sources (
  id uuid primary key default gen_random_uuid(),
  scheme_id uuid not null references public.schemes(id) on delete cascade,
  url text not null,
  title text,
  kind text, -- official/guideline/notification/faq/other
  is_primary boolean not null default false,
  checked_at timestamptz,
  created_at timestamptz not null default now()
);
create index scheme_sources_scheme_idx on public.scheme_sources (scheme_id);

-- 3) eligibility_questions (v2)
create table public.eligibility_questions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  question text not null,
  help_text text,
  answer_type text not null default 'boolean', -- boolean/single/multi/number/text
  options jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger eligibility_questions_set_updated_at before update on public.eligibility_questions
for each row execute function public.set_updated_at();

-- 4) eligibility_rules (v2 mapping)
create table public.eligibility_rules (
  id uuid primary key default gen_random_uuid(),
  scheme_id uuid not null references public.schemes(id) on delete cascade,
  question_id uuid not null references public.eligibility_questions(id) on delete cascade,
  operator text not null default 'eq', -- eq/neq/in/gt/gte/lt/lte/contains
  value jsonb not null default 'true'::jsonb,
  required boolean not null default true,
  created_at timestamptz not null default now(),
  unique (scheme_id, question_id)
);
create index eligibility_rules_scheme_idx on public.eligibility_rules (scheme_id);
create index eligibility_rules_question_idx on public.eligibility_rules (question_id);

-- RLS: public read for published schemes/sources; questions readable; writes via service role only
alter table public.schemes enable row level security;
alter table public.scheme_sources enable row level security;
alter table public.eligibility_questions enable row level security;
alter table public.eligibility_rules enable row level security;

create policy "public read published schemes" on public.schemes
  for select to anon, authenticated using (is_published = true);

create policy "public read sources for published schemes" on public.scheme_sources
  for select to anon, authenticated using (
    exists (select 1 from public.schemes s where s.id = scheme_id and s.is_published = true)
  );

create policy "public read active questions" on public.eligibility_questions
  for select to anon, authenticated using (is_active = true);

create policy "public read rules for published schemes" on public.eligibility_rules
  for select to anon, authenticated using (
    exists (select 1 from public.schemes s where s.id = scheme_id and s.is_published = true)
  );

-- service_role full access
create policy "service role all schemes" on public.schemes for all to service_role using (true) with check (true);
create policy "service role all scheme_sources" on public.scheme_sources for all to service_role using (true) with check (true);
create policy "service role all eligibility_questions" on public.eligibility_questions for all to service_role using (true) with check (true);
create policy "service role all eligibility_rules" on public.eligibility_rules for all to service_role using (true) with check (true);


