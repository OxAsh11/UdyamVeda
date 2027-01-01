CREATE TABLE public.applications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  scheme_name text not null,
  scheme_slug text,
  official_url text,
  status      text not null default 'started'
                check (status in ('started','submitted','approved','rejected')),
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

CREATE TABLE public.application_tasks (
  id              uuid primary key default gen_random_uuid(),
  application_id  uuid not null references public.applications(id) on delete cascade,
  label           text not null,
  done            boolean not null default false,
  sort_order      int not null default 0
);

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "apps_select_own" ON public.applications FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "apps_insert_own" ON public.applications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "apps_update_own" ON public.applications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "apps_delete_own" ON public.applications FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "tasks_select_own" ON public.application_tasks FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.applications a WHERE a.id = application_id AND a.user_id = auth.uid()));
CREATE POLICY "tasks_insert_own" ON public.application_tasks FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.applications a WHERE a.id = application_id AND a.user_id = auth.uid()));
CREATE POLICY "tasks_update_own" ON public.application_tasks FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.applications a WHERE a.id = application_id AND a.user_id = auth.uid()));
CREATE POLICY "tasks_delete_own" ON public.application_tasks FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.applications a WHERE a.id = application_id AND a.user_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.set_applications_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN new.updated_at = now(); RETURN new; END; $$;
CREATE TRIGGER applications_set_updated_at BEFORE UPDATE ON public.applications
FOR EACH ROW EXECUTE FUNCTION public.set_applications_updated_at();
