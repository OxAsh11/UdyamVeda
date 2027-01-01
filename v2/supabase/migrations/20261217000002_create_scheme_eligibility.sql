create table if not exists public.scheme_eligibility (
  scheme_slug text references public.schemes(slug) on delete cascade,
  field       text not null,    -- same vocabulary as questions.key: 'sector', 'stage', 'state', 'founder_type', 'coverage', 'benefit_type', 'authority_type'
  value       text not null,
  primary key (scheme_slug, field, value)
);

create index if not exists scheme_eligibility_field_value_idx
  on public.scheme_eligibility (field, value);

-- Sector vocabulary alignment note (see 20261217000001_create_questions.sql):
-- schemes.category values: business, agriculture, animal-husbandry, aids-appliances, banking-and-money,
-- apprenticeship, financial-assistance, education, etc. We auto-populate sector from lower(trim(category)).
-- Question sectors like manufacturing/food_beverage/services/technology/retail/fitness/textile/construction
-- may not exist as raw DB categories; matching should treat 'business' as a broad fallback where appropriate.
-- TODO: run SELECT DISTINCT category, count(*) as cnt FROM schemes GROUP BY category ORDER BY cnt DESC;
-- and add alias rows (e.g. business -> services/retail/manufacturing) if product confirms.

-- Auto-populate from existing scheme columns. Re-run is safe (ON CONFLICT DO NOTHING).

-- sector <- lower(trim(category))
insert into public.scheme_eligibility (scheme_slug, field, value)
select slug, 'sector', lower(trim(category))
from public.schemes
where category is not null and category <> ''
on conflict do nothing;

-- coverage <- lower(trim(coverage))
insert into public.scheme_eligibility (scheme_slug, field, value)
select slug, 'coverage', lower(trim(coverage))
from public.schemes
where coverage is not null and coverage <> ''
on conflict do nothing;

-- benefit_type <- lower(trim(benefit_type))
insert into public.scheme_eligibility (scheme_slug, field, value)
select slug, 'benefit_type', lower(trim(benefit_type))
from public.schemes
where benefit_type is not null and benefit_type <> ''
on conflict do nothing;

-- authority_type: central vs state
insert into public.scheme_eligibility (scheme_slug, field, value)
select slug, 'authority_type',
  case
    when lower(authority) like '%state%' then 'state'
    else 'central'
  end
from public.schemes
where authority is not null
on conflict do nothing;

-- IMPORTANT: universal schemes handling.
-- Insert a sentinel row for every scheme that has fewer than 2 eligibility rows after auto-populate
-- (these are open/universal schemes).
insert into public.scheme_eligibility (scheme_slug, field, value)
select s.slug, 'coverage', 'national'
from public.schemes s
where (select count(*) from public.scheme_eligibility se where se.scheme_slug = s.slug) < 2
on conflict do nothing;
