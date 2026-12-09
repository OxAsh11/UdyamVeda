-- Delta corrections missed when 20261209150000 and 20261209151000 were applied before regeneration.
-- PM-KUSUM freshness + Ayushman Sahakar and Yuva Sahakar rule corrections.
begin;
do $$
declare
  reviewer_id uuid;
  reason constant text := 'claude-code:freshness-flagship-delta-2026-12-09';
begin
  select user_id into reviewer_id from public.catalog_reviewers where active = true order by created_at asc limit 1;
  if reviewer_id is null then
    raise exception 'No active catalog reviewer found.';
  end if;
  perform set_config('request.jwt.claim.sub', reviewer_id::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);

  if exists (select 1 from public.opportunities where slug = 'pradhan-mantri-kisan-urja-suraksha-evam-utthaan-mahabhiyaan-pm-kusum') then
    perform public.publish_catalog_correction('pradhan-mantri-kisan-urja-suraksha-evam-utthaan-mahabhiyaan-pm-kusum', '{"status":"active","application":{"window_note":"Implementation extended to 31 Mar 2027 (MNRE OM 28 Sep 2026; Lok Sabha answer 29 Jul 2026) for projects with PPA signed or notice to proceed issued by 31 Dec 2025; financial closure for Components A and C by 31 Dec 2026. No new allocations beyond state allocations — apply through your state implementing agency or DISCOM."}}'::jsonb, reason);
  else
    raise warning 'freshness correction skipped, slug not found: %', 'pradhan-mantri-kisan-urja-suraksha-evam-utthaan-mahabhiyaan-pm-kusum';
  end if;

  if exists (select 1 from public.opportunities where slug = 'ayushman-sahakar-cooperative-healthcare-support') then
    perform public.publish_catalog_correction('ayushman-sahakar-cooperative-healthcare-support', '{"rules":{"all":[{"field":"entity_type","operator":"equals","value":"cooperative"},{"any":[{"field":"activity_codes","operator":"contains","value":"clinic_lab"},{"field":"activity_codes","operator":"contains","value":"daycare"},{"field":"activity_codes","operator":"contains","value":"healthcare_services"}]},{"field":"healthcare_or_health_education_bye_law_provision","operator":"equals","value":true},{"field":"required_statutory_permissions_ready","operator":"equals","value":true},{"field":"viable_business_plan","operator":"equals","value":true}],"unknown_handling":"needs_information"}}'::jsonb, reason);
  else
    raise warning 'freshness correction skipped, slug not found: %', 'ayushman-sahakar-cooperative-healthcare-support';
  end if;

  if exists (select 1 from public.opportunities where slug = 'yuva-sahakar-cooperative-enterprise-support-innovation') then
    perform public.publish_catalog_correction('yuva-sahakar-cooperative-enterprise-support-innovation', '{"rules":{"all":[{"field":"entity_type","operator":"equals","value":"cooperative"},{"field":"registration_age_years","operator":"greater_than_or_equal","value":0.25},{"field":"positive_net_worth","operator":"equals","value":true},{"field":"new_innovative_or_value_chain_project","operator":"equals","value":true},{"field":"viable_business_plan","operator":"equals","value":true}],"unknown_handling":"needs_information"}}'::jsonb, reason);
  else
    raise warning 'freshness correction skipped, slug not found: %', 'yuva-sahakar-cooperative-enterprise-support-innovation';
  end if;
end $$;
commit;
