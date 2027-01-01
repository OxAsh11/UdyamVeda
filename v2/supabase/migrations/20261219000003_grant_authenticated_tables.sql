-- Grant SELECT/INSERT/UPDATE/DELETE on tables created via SQL migrations
-- to the authenticated role. Required alongside RLS policies — without GRANT
-- the role gets "permission denied for table" even with policies in place.

GRANT SELECT, INSERT, UPDATE, DELETE ON public.businesses        TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.applications      TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.application_tasks TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_schemes     TO authenticated;
