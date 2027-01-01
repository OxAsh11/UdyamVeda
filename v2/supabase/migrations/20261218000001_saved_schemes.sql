CREATE TABLE public.saved_schemes (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  scheme_id  uuid not null references public.schemes(id) on delete cascade,
  saved_at   timestamptz not null default now(),
  PRIMARY KEY (user_id, scheme_id)
);
ALTER TABLE public.saved_schemes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "saved_select_own" ON public.saved_schemes FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "saved_insert_own" ON public.saved_schemes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "saved_delete_own" ON public.saved_schemes FOR DELETE TO authenticated USING (auth.uid() = user_id);
