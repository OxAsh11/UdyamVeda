-- Split founder_type (beneficiary category) from entity_type (legal business form).
-- founder_type keeps beneficiary-category meaning (onboarding/question values).
-- entity_type is the legal form previously (incorrectly) stored in founder_type.

alter table public.businesses
  add column if not exists entity_type text;

-- Backfill only rows where founder_type holds an entity-type value. Idempotent.
update public.businesses
set entity_type = founder_type,
    founder_type = null
where founder_type in ('sole', 'partnership', 'llp', 'pvt_ltd', 'cooperative', 'other')
  and entity_type is null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'businesses_entity_type_check'
  ) then
    alter table public.businesses
      add constraint businesses_entity_type_check
      check (entity_type is null or entity_type in ('sole', 'partnership', 'llp', 'pvt_ltd', 'cooperative', 'other'));
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'businesses_founder_type_check'
  ) then
    alter table public.businesses
      add constraint businesses_founder_type_check
      check (founder_type is null or founder_type in ('general', 'woman', 'sc_st', 'obc', 'differently_abled', 'ex_serviceman'));
  end if;
end $$;

comment on column public.businesses.founder_type is 'Beneficiary category (matches questions.key founder_type): general,woman,sc_st,obc,differently_abled,ex_serviceman.';
comment on column public.businesses.entity_type is 'Legal business form: sole,partnership,llp,pvt_ltd,cooperative,other. Not a beneficiary category.';

-- profiles.founder_type (from 20261217000000_extend_profiles.sql) is legacy/unused in app code; intentionally left in place (no destructive drop).
