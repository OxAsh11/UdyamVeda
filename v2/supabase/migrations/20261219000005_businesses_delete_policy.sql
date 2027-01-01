-- Let users delete their own businesses (safe to re-run).
GRANT DELETE ON public.businesses TO authenticated;

DROP POLICY IF EXISTS "businesses_delete_own" ON public.businesses;
CREATE POLICY "businesses_delete_own" ON public.businesses
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
