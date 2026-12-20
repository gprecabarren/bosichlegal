create table if not exists public.news_categories (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 2 and 80),
  slug text not null unique check (char_length(slug) <= 80 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '' check (char_length(description) <= 320),
  created_at timestamptz not null default now()
);

alter table public.news_categories enable row level security;
revoke all on public.news_categories from public, anon, authenticated;
grant select, insert, update, delete on public.news_categories to service_role;

alter table public.news_posts add column if not exists category_id uuid references public.news_categories(id) on delete set null;
create index if not exists news_posts_category_id_idx on public.news_posts(category_id);
