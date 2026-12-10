-- Freshness automation activation (part 1 of 2; code ships separately):
-- 1. Every active registry row gets a schedulable cadence. Existing values
--    (weekly/monthly/daily from seed batches) are preserved; only missing
--    values fall back to 'monthly' (the conservative window).
-- 2. last_checked_at is seeded from the newest last_verified_at among
--    catalog versions whose PRIMARY source is the registry row. This is not
--    a fabricated check: those versions were genuinely verified on those
--    dates during the Dec 2026 freshness rounds. Rows with no verified
--    linked version stay NULL and are therefore due on the first scheduler
--    pass, which is the correct behaviour.
-- Idempotent: safe to re-run.
begin;

update public.source_registry
   set cadence = 'monthly'
 where cadence is null or btrim(cadence) = '';

update public.source_registry
   set active = true
 where active is null;

with primary_verified as (
  select os.source_registry_id as registry_id,
         max(v.last_verified_at) as last_verified_at
    from public.opportunity_sources os
    join public.opportunity_versions v
      on v.id = os.opportunity_version_id
   where os.is_primary
     and os.source_registry_id is not null
     and v.last_verified_at is not null
   group by os.source_registry_id
)
update public.source_registry sr
   set last_checked_at = greatest(sr.last_checked_at, pv.last_verified_at)
  from primary_verified pv
 where sr.id = pv.registry_id
   and (sr.last_checked_at is null or pv.last_verified_at > sr.last_checked_at);

commit;
