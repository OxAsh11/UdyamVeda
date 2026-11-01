-- Area 1 PRD v2, Module M7: the privacy promises that only the database can keep.
--
-- The consent gate and the delete endpoint are enforced in the API, but the
-- promise that one founder cannot reach another's answers rests on RLS. A
-- cross-tenant delete is the dangerous case, because RLS makes it silent: the
-- statement succeeds and removes nothing, so the only proof is that the owner's
-- rows are still there afterwards.
--
-- Executes real RLS predicates with temporary fixtures. Everything rolls back.
begin;
do $$
declare
  test_owner uuid;
  test_business uuid := gen_random_uuid();
begin
  select id into test_owner from auth.users order by created_at limit 1;
  if test_owner is null then raise exception 'An existing Auth user is required for the owner fixture'; end if;
  perform set_config('test.owner_id', test_owner::text, true);
  perform set_config('test.business_id', test_business::text, true);

  insert into public.businesses (id, owner_id, name) values (test_business, test_owner, 'ROLLBACK ONLY privacy test');
  insert into public.business_memberships (business_id, user_id, role) values (test_business, test_owner, 'owner');
  -- One sensitive answer and one ordinary one, as a founder would have.
  insert into public.business_facts (business_id, fact_key, fact_value) values
    (test_business, 'social_category', '{"value": "sc"}'),
    (test_business, 'state', '{"value": "bihar"}');
  insert into public.consent_records (user_id, business_id, purpose, policy_version, granted)
    values (test_owner, test_business, 'founder_profile_sensitive', '2026-11-01', true);
end $$;

-- The founder can see their own answers and their own consent.
select set_config('request.jwt.claim.sub', current_setting('test.owner_id'), true);
set local role authenticated;
do $$
begin
  if (select count(*) from public.business_facts where business_id = current_setting('test.business_id')::uuid) <> 2 then
    raise exception 'Owner cannot read their own answers';
  end if;
  if not exists (select 1 from public.consent_records where business_id = current_setting('test.business_id')::uuid) then
    raise exception 'Owner cannot read their own consent record';
  end if;
end $$;
reset role;

-- A different signed-in founder must not be able to read, delete or forge any
-- of it. The delete is the one that matters most: it fails silently.
select set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);
set local role authenticated;
do $$
declare
  removed integer;
begin
  if exists (select 1 from public.business_facts where business_id = current_setting('test.business_id')::uuid) then
    raise exception 'Another founder could read these answers';
  end if;
  if exists (select 1 from public.consent_records where user_id = current_setting('test.owner_id')::uuid) then
    raise exception 'Another founder could read this consent record';
  end if;

  -- Mirrors DELETE /api/founder/facts run by the wrong person.
  delete from public.business_facts where business_id = current_setting('test.business_id')::uuid;
  get diagnostics removed = row_count;
  if removed <> 0 then
    raise exception 'Another founder deleted % answer row(s)', removed;
  end if;

  -- Nor may they withdraw, or manufacture, somebody else's consent.
  update public.consent_records set withdrawn_at = now() where user_id = current_setting('test.owner_id')::uuid;
  get diagnostics removed = row_count;
  if removed <> 0 then
    raise exception 'Another founder withdrew % consent record(s)', removed;
  end if;

  begin
    insert into public.consent_records (user_id, business_id, purpose, policy_version, granted)
    values (current_setting('test.owner_id')::uuid, current_setting('test.business_id')::uuid, 'founder_profile_sensitive', '2026-11-01', true);
    raise exception 'Another founder could grant consent on this account';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- The owner's answers survived the stranger's delete.
select set_config('request.jwt.claim.sub', current_setting('test.owner_id'), true);
set local role authenticated;
do $$
begin
  if (select count(*) from public.business_facts where business_id = current_setting('test.business_id')::uuid) <> 2 then
    raise exception 'Answers were lost to another founder''s delete';
  end if;

  -- The founder deleting their own answers does work, and a second run is a
  -- no-op rather than an error.
  delete from public.business_facts where business_id = current_setting('test.business_id')::uuid;
  if exists (select 1 from public.business_facts where business_id = current_setting('test.business_id')::uuid) then
    raise exception 'Owner could not delete their own answers';
  end if;
  delete from public.business_facts where business_id = current_setting('test.business_id')::uuid;
end $$;
reset role;

-- Nothing here is readable signed out.
select set_config('request.jwt.claim.sub', '', true);
set local role anon;
do $$
begin
  if exists (select 1 from public.consent_records where business_id = current_setting('test.business_id')::uuid) then
    raise exception 'Consent records are public';
  end if;
  if exists (select 1 from public.business_facts where business_id = current_setting('test.business_id')::uuid) then
    raise exception 'Founder answers are public';
  end if;
end $$;
reset role;
rollback;
select 'passed' as founder_facts_privacy;
