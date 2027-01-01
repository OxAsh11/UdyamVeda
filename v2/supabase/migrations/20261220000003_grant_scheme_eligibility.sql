-- Grant read access for scheme_eligibility (public reference data) and harden RLS.
-- questions was granted SELECT in 20261220000001; keep idempotent.

grant select on public.scheme_eligibility to anon, authenticated;

alter table public.questions enable row level security;
alter table public.scheme_eligibility enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'questions' and policyname = 'public read questions'
  ) then
    create policy "public read questions" on public.questions
      for select to anon, authenticated using (true);
  end if;
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'scheme_eligibility' and policyname = 'public read scheme eligibility'
  ) then
    create policy "public read scheme eligibility" on public.scheme_eligibility
      for select to anon, authenticated using (true);
  end if;
end $$;

-- No INSERT/UPDATE/DELETE policies: anon/authenticated are read-only. service_role bypasses RLS for admin writes.
