-- PRD Area 1, M4: every question says what it changes for the founder, where
-- its options come from, and whether it can be skipped.
--
-- `why` is not the same as `help`. Help says how to answer ("type in your own
-- words"); why says what turns on the answer ("rural areas get a higher
-- subsidy"), which is what earns a question its place on the screen.
--
-- The values come from the generated questions seed that follows.
alter table public.questions
  add column if not exists why_en text,
  add column if not exists why_hi text,
  add column if not exists why_mr text,
  -- 'static' means the fact's own allowed values; anything else names a
  -- reference dataset (M2), so state-specific option lists are not hard-coded
  -- into question copy.
  add column if not exists options_source text not null default 'static',
  -- Activity and state decide too much to skip; everything else can be passed
  -- over, and "don't know" never blocks a result.
  add column if not exists can_skip boolean not null default true,
  -- Copy drafted by Claude Code and awaiting the owner's reading, chiefly the
  -- Marathi. It never hides a question; it only marks it for review.
  add column if not exists needs_owner_review boolean not null default false;
