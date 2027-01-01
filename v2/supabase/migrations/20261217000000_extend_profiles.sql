alter table public.profiles
  add column if not exists business_name   text,
  add column if not exists sector          text,
  add column if not exists stage           text,
  add column if not exists state           text,
  add column if not exists district        text,
  add column if not exists founder_type    text,
  add column if not exists initial_capital text,
  add column if not exists employee_count  text,
  add column if not exists intent          text,
  add column if not exists onboarding_done boolean not null default false;
