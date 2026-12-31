-- Supabase > SQL Editor дотор нэг удаа ажиллуулна.

-- Хэн тоглож болох вэ. Хоосон бол Google account-тай хэн ч нэвтэрнэ.
-- Нэг л email нэмсэн цагт зөвхөн жагсаалтад байгаа хүмүүс нэвтэрнэ.
create table public.allowed_players (
  email text primary key check (email = lower(email))
);
alter table public.allowed_players enable row level security;
revoke all on public.allowed_players from anon, authenticated;

create function public.can_play() returns boolean
language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null and (
    not exists (select 1 from public.allowed_players)
    or exists (select 1 from public.allowed_players where email = lower((select auth.jwt()) ->> 'email'))
  );
$$;
revoke all on function public.can_play() from public, anon;
grant execute on function public.can_play() to authenticated;

-- Тоглогч бүрийн save. Хүн бүр зөвхөн өөрийнхийг уншиж, бичнэ.
create table public.saves (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  game text not null check (char_length(game) between 1 and 64),
  data jsonb not null check (pg_column_size(data) < 262144),
  updated_at timestamptz not null default now(),
  primary key (user_id, game)
);
alter table public.saves enable row level security;
revoke all on public.saves from anon, authenticated;
grant select, insert, update, delete on public.saves to authenticated;
create policy "own saves" on public.saves for all to authenticated
  using (user_id = (select auth.uid()) and (select public.can_play()))
  with check (user_id = (select auth.uid()) and (select public.can_play()));
