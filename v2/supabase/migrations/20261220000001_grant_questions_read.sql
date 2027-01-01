-- Onboarding reads public.questions (static reference data). The table was created
-- without a GRANT, so every role got "permission denied for table questions".
GRANT SELECT ON public.questions TO anon, authenticated;
