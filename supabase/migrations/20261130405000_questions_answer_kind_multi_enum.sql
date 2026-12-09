-- The PRD question seed uses multi_enum for questions that accept several options.
-- Extend the answer-kind check so the generated v6 seed can be applied.
alter table public.questions
  drop constraint if exists questions_answer_kind_check;

alter table public.questions
  add constraint questions_answer_kind_check
  check (answer_kind in ('single', 'multi', 'multi_enum', 'number', 'band', 'yes_no', 'date', 'text', 'activity_search'));
