-- Crack the Code: accounts, daily results, solo history.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
--
-- Rules of the road:
--   * Every table has Row Level Security on.
--   * Players can read and edit only their own profile and solo games.
--   * daily_results is written ONLY by the game server (secret key), so a
--     score can't be posted from a browser. Players can read their own.

-- ---------- profiles: one per signed-in player ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  name        text not null default 'Player' check (char_length(name) between 1 and 18),
  country     text check (country ~ '^[A-Z]{2}$'),
  role        text not null default 'player' check (role in ('player', 'admin')),
  banned      boolean not null default false,
  created_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "read own profile" on public.profiles
  for select using (auth.uid() = id);

-- players may change their name and country, nothing else
create policy "update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

revoke update on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (name, country) on public.profiles to authenticated;

-- a profile is made when someone signs up, named from their Google/Facebook name
create or replace function public.make_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    left(coalesce(nullif(trim(split_part(new.raw_user_meta_data ->> 'full_name', ' ', 1)), ''), 'Player'), 18)
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.make_profile();

-- ---------- daily_results: the ranked game, written by the server ----------
create table if not exists public.daily_results (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  day         date not null,
  tries       smallint not null check (tries between 1 and 40),
  ms          integer not null check (ms >= 0),
  solved_at   timestamptz not null default now(),
  primary key (user_id, day)          -- the first solve of the day is the one that counts
);

create index if not exists daily_results_day on public.daily_results (day, tries, ms);

alter table public.daily_results enable row level security;

create policy "read own daily results" on public.daily_results
  for select using (auth.uid() = user_id);

grant select on public.daily_results to authenticated;
-- no insert/update/delete grants: only the server's secret key can write

-- ---------- solo_games: practice history, kept 2 days, private ----------
create table if not exists public.solo_games (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  guesses     text[] not null check (cardinality(guesses) between 1 and 200),
  code        text not null check (code ~ '^[0-9]{4}$'),
  solved      boolean not null,
  played_at   timestamptz not null default now()
);

create index if not exists solo_games_user on public.solo_games (user_id, played_at desc);

alter table public.solo_games enable row level security;

create policy "read own solo games" on public.solo_games
  for select using (auth.uid() = user_id);
create policy "add own solo games" on public.solo_games
  for insert with check (auth.uid() = user_id);
create policy "delete own solo games" on public.solo_games
  for delete using (auth.uid() = user_id);

grant select, insert, delete on public.solo_games to authenticated;

-- games older than 2 days are dropped whenever a new one is saved
create or replace function public.trim_solo_games()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.solo_games
  where user_id = new.user_id and played_at < now() - interval '2 days';
  return new;
end $$;

drop trigger if exists solo_games_trim on public.solo_games;
create trigger solo_games_trim
  after insert on public.solo_games
  for each row execute function public.trim_solo_games();
