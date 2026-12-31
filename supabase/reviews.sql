-- Review. Supabase > SQL Editor дотор schema.sql-ийн дараа нэг удаа ажиллуулна.
begin;

-- Сайтын эзэн. Email-ээ энд биш, SQL Editor дотор нэмнэ:
--   insert into public.site_owner values ('...@gmail.com');
create table if not exists public.site_owner (
  email text primary key check (email = lower(email))
);
alter table public.site_owner enable row level security;
revoke all on public.site_owner from anon, authenticated;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.site_owner where email = lower((select auth.jwt()) ->> 'email'));
$$;
revoke all on function public.is_owner() from public, anon;
grant execute on function public.is_owner() to authenticated;

-- Нэг account нэг тоглоомд нэг л review. Засах эрх байхгүй.
-- Нэр, зургийг хүн өөрөө бичихгүй, Google account-аас нь авна.
create table if not exists public.reviews (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  game text not null check (game ~ '^[a-z0-9-]{1,64}$'),
  stars smallint not null check (stars between 1 and 5),
  body text not null check (char_length(btrim(body)) between 2 and 600),
  name text not null default left(coalesce(nullif(btrim(auth.jwt() -> 'user_metadata' ->> 'full_name'), ''), 'Тоглогч'), 60),
  photo text default case when auth.jwt() -> 'user_metadata' ->> 'avatar_url' like 'https://lh3.googleusercontent.com/%'
    then left(auth.jwt() -> 'user_metadata' ->> 'avatar_url', 500) end,
  created_at timestamptz not null default now(),
  primary key (user_id, game)
);
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant select, delete on public.reviews to authenticated;
grant insert (game, stars, body) on public.reviews to authenticated;

drop policy if exists "players read reviews" on public.reviews;
create policy "players read reviews" on public.reviews for select to authenticated
  using ((select public.can_play()));
drop policy if exists "one own review" on public.reviews;
create policy "one own review" on public.reviews for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.can_play()));
drop policy if exists "owner removes reviews" on public.reviews;
create policy "owner removes reviews" on public.reviews for delete to authenticated
  using ((select public.is_owner()));

-- Дизайн шалгах жишээ review. Зөвхөн эзэнд харагдана, дундаж үнэлгээнд бусдад орохгүй.
create table if not exists public.sample_reviews (
  id int primary key,
  game text not null, stars smallint not null, body text not null, name text not null,
  created_at timestamptz not null default now()
);
alter table public.sample_reviews enable row level security;
revoke all on public.sample_reviews from anon, authenticated;
grant select, delete on public.sample_reviews to authenticated;
drop policy if exists "owner only" on public.sample_reviews;
create policy "owner only" on public.sample_reviews for all to authenticated
  using ((select public.is_owner()));

commit;
