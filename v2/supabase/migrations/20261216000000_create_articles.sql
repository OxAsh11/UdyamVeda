create table public.articles (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  title         text not null,
  type          text not null check (type in ('guide', 'news')),
  summary       text,
  body          text,
  source        text,
  source_url    text,
  tags          text[] default '{}',
  category      text,
  published_at  timestamptz,
  last_verified_at timestamptz,
  generated_by  text default 'human' check (generated_by in ('human', 'ai', 'api')),
  status        text default 'draft' check (status in ('draft', 'published')),
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

alter table public.articles enable row level security;
create policy "Public read published articles"
  on public.articles for select
  using (status = 'published');
create index on public.articles (type, status, published_at desc);
