-- Slug rename: moca-production-linked-incentive-drones-components-closed
--   -> moca-production-linked-incentive-drones-components
-- The old slug baked a lifecycle status into the identity. Status belongs in
-- the status column (the record is confirmed closed as of round 11); if the
-- scheme ever reopens, the slug must not contradict it. All foreign keys in
-- this schema reference opportunities(id), not slug, so this is a display-key
-- change only. The public URL /schemes/<old-slug> will change accordingly.
begin;
do $$
declare
  n int;
begin
  if exists (select 1 from public.opportunities where slug = 'moca-production-linked-incentive-drones-components') then
    raise exception 'new slug already exists; aborting rename';
  end if;
  update public.opportunities
     set slug = 'moca-production-linked-incentive-drones-components'
   where slug = 'moca-production-linked-incentive-drones-components-closed';
  get diagnostics n = row_count;
  if n <> 1 then
    raise exception 'expected exactly 1 drone PLI record to rename, updated %', n;
  end if;
end $$;
commit;
