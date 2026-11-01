-- PRD Area 1, M8: where a saved answer came from, and whether it describes the
-- person or the business.
--
-- A founder can have more than one business. Their age and category do not
-- change between them, so person and family answers are stored once and shared,
-- while turnover and premises stay with each business. Copying person answers
-- into every business would let them drift apart and ask the founder twice.
alter table public.business_facts
  -- 'person' answers (the person and family dimensions) are shared across every
  -- business this founder owns; 'business' answers belong to one.
  add column if not exists scope text not null default 'business'
    check (scope in ('business', 'person')),
  -- When the founder gave this answer. updated_at moves for any write, so it
  -- cannot say how old the answer itself is, which is what staleness needs.
  add column if not exists answered_at timestamptz,
  -- The wording the founder answered. Stays null until questions are versioned:
  -- filling it with an unrelated hash would read as provenance it is not.
  add column if not exists question_version text;

-- Reading one business means also finding this founder's person answers, which
-- are held against whichever business was open when they were given.
create index if not exists business_facts_person_scope_idx
  on public.business_facts (business_id, scope)
  where scope = 'person';

-- Existing rows predate the column. Backfill person scope from the fact
-- dictionary's dimensions rather than from a list repeated here.
update public.business_facts as facts
set scope = 'person'
from public.fact_definitions as definitions
where definitions.key = facts.fact_key
  and definitions.dimension in ('person', 'family')
  and facts.scope <> 'person';

-- An answer saved before this migration has no recorded answer date; the row's
-- own last write is the closest honest stand-in.
update public.business_facts set answered_at = updated_at where answered_at is null;
