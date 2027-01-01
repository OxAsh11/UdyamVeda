-- Settings save failed with "permission denied for table profiles" (42501).
-- Policies exist; signed-in users also need table privileges.
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
