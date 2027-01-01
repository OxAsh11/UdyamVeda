-- Links to documents the owner already keeps elsewhere (Drive, Dropbox, ...). No files are stored here.
CREATE TABLE IF NOT EXISTS public.business_documents (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 120),
  url         text not null check (char_length(url) <= 2000 and url ~* '^https?://'),
  category    text not null default 'other' check (category in ('registration','licence','tax','financial','identity','other')),
  note        text check (note is null or char_length(note) <= 500),
  created_at  timestamptz not null default now()
);
CREATE INDEX IF NOT EXISTS business_documents_user_idx ON public.business_documents (user_id, created_at DESC);
ALTER TABLE public.business_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "docs_select_own" ON public.business_documents FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "docs_insert_own" ON public.business_documents FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "docs_delete_own" ON public.business_documents FOR DELETE TO authenticated USING (auth.uid() = user_id);
GRANT SELECT, INSERT, DELETE ON public.business_documents TO authenticated;
