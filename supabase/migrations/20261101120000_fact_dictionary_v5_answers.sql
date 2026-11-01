-- PRD Area 1, M1, Table 6.1: moves saved answers to the facts that replace them,
-- as src/lib/opportunities/fact-migrations.ts does. Old rows stay in place, and
-- an answer already saved under a new fact is never overwritten. updated_at is
-- carried over because a copied answer is no newer than the one it came from.
-- Free-text district moves to district_code in M2, which brings the district list.

-- fpo_member true becomes ["fpo"]. False says nothing about cooperatives or SHGs,
-- so that founder is asked.
insert into public.business_facts (business_id, fact_key, fact_value, source, confidence, created_at, updated_at)
select business_id, 'collective_member', '{"value": ["fpo"]}'::jsonb, source, confidence, created_at, updated_at
from public.business_facts
where fact_key = 'fpo_member' and fact_value -> 'value' = 'true'::jsonb
on conflict (business_id, fact_key) do nothing;

-- The founder's own answer is kept under its new name. area_type itself stays
-- because the results engine reads it until M3 derives it.
insert into public.business_facts (business_id, fact_key, fact_value, source, confidence, created_at, updated_at)
select business_id, 'area_type_self_reported', fact_value, source, confidence, created_at, updated_at
from public.business_facts
where fact_key = 'area_type' and fact_value ->> 'value' in ('rural', 'urban')
on conflict (business_id, fact_key) do nothing;

-- A proprietor or an unregistered founder is one owner. Other forms are asked.
insert into public.business_facts (business_id, fact_key, fact_value, source, confidence, created_at, updated_at)
select business_id, 'owners_count_band', '{"value": "one"}'::jsonb, 'derived', confidence, created_at, updated_at
from public.business_facts
where fact_key = 'entity_type' and fact_value ->> 'value' in ('proprietorship', 'not_registered')
on conflict (business_id, fact_key) do nothing;

-- fpo_member is no longer in the dictionary. It has no dimension, so it is
-- retired before the columns become required.
update public.fact_definitions set active = false where key = 'fpo_member';

alter table public.fact_definitions
  add constraint fact_definitions_active_has_dimension check (not active or dimension is not null),
  add constraint fact_definitions_active_has_asked_in check (not active or asked_in is not null);
