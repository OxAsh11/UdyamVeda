-- Repair: Batch 4 pack rows for mahila-samriddhi-yojana-maharashtra did not
-- land from 20261209183000 (verified live 2026-12-09: 0 of 4 rows present,
-- all other Batch 4 schemes correct). Idempotent re-insert.
begin;
do $$
declare
  reviewer_id uuid;
begin
  select user_id into reviewer_id from public.catalog_reviewers where active = true order by created_at asc limit 1;
  if reviewer_id is null then
    raise exception 'No active catalog reviewer found. Add a row to public.catalog_reviewers (active=true) for an existing auth user, then rerun.';
  end if;
  perform set_config('request.jwt.claim.sub', reviewer_id::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);

  insert into public.opportunity_packs (opportunity_id, pack_id)
  select o.id, x.pack_id from (values
    ('mahila-samriddhi-yojana-maharashtra', 'artisan'),
    ('mahila-samriddhi-yojana-maharashtra', 'manufacturing'),
    ('mahila-samriddhi-yojana-maharashtra', 'services_retail'),
    ('mahila-samriddhi-yojana-maharashtra', 'agri')
  ) as x(slug, pack_id) join public.opportunities o on o.slug = x.slug
  on conflict (opportunity_id, pack_id) do nothing;
end $$;
commit;
