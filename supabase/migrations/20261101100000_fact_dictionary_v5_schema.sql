-- PRD Area 1, M1: every fact says which dimension it belongs to, when it is
-- asked, and when it goes stale. The values come from the generated seed that
-- follows; 20261101120000 makes the first two required once they are filled.
alter table public.fact_definitions
  add column if not exists dimension text
    check (dimension in ('person', 'family', 'ownership', 'place', 'activity', 'enterprise', 'money', 'intent', 'production')),
  add column if not exists asked_in text
    check (asked_in in ('onboarding', 'after_results', 'derived_only')),
  add column if not exists refresh_after_days integer
    check (refresh_after_days > 0);
