-- Midad (مداد) — Supabase Schema for Google Account Backup, Reading Club & Friend Libraries
-- Paste into Supabase Dashboard -> SQL Editor -> Run once.
-- Note: Enable "Google" provider in Authentication -> Providers, and add redirect URLs:
--   1) midad://auth/callback
--   2) https://your-web-domain.com/ (or http://localhost:8787/)

create extension if not exists pgcrypto;

create table if not exists public.midad_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  friend_code text unique not null,
  display_name text not null default 'قارئ مداد',
  avatar_url text default '',
  daily_goal integer not null default 15,
  today_date text default '',
  today_pages integer not null default 0,
  week_pages integer not null default 0,
  streak integer not null default 0,
  longest_streak integer not null default 0,
  current_book_title text default '',
  current_book_page integer not null default 0,
  current_book_total integer not null default 1,
  current_book_pct integer not null default 0,
  share_library boolean not null default true,
  updated_at timestamptz not null default now()
);

create index if not exists idx_midad_profiles_friend_code on public.midad_profiles(friend_code);

create table if not exists public.midad_user_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.midad_shelves (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  shelf text not null check (shelf in ('reading', 'read', 'want')),
  title text not null,
  author text default '',
  cover text default '',
  pages integer not null default 0,
  pct integer not null default 0,
  rating numeric(3,1) not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists idx_midad_shelves_user_shelf on public.midad_shelves(user_id, shelf);

create table if not exists public.midad_friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  addressee_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'accepted' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  unique (requester_id, addressee_id)
);

create index if not exists idx_midad_friendships_pair on public.midad_friendships(requester_id, addressee_id);

create table if not exists public.midad_cheers (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references auth.users(id) on delete cascade,
  to_user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('cheer', 'nudge')),
  message text default '',
  created_at timestamptz not null default now()
);

-- Grant table privileges to signed-in users (RLS policies below restrict row access)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.midad_profiles to authenticated;
grant select, insert, update, delete on public.midad_user_backups to authenticated;
grant select, insert, update, delete on public.midad_shelves to authenticated;
grant select, insert, update, delete on public.midad_friendships to authenticated;
grant select, insert on public.midad_cheers to authenticated;

-- Enable Row Level Security
alter table public.midad_profiles enable row level security;
alter table public.midad_user_backups enable row level security;
alter table public.midad_shelves enable row level security;
alter table public.midad_friendships enable row level security;
alter table public.midad_cheers enable row level security;

-- Profiles: authenticated users can read profiles (needed to add by friend_code and display radar) and write their own
drop policy if exists "midad_profiles_select" on public.midad_profiles;
create policy "midad_profiles_select" on public.midad_profiles
  for select to authenticated using (true);

drop policy if exists "midad_profiles_upsert_own" on public.midad_profiles;
create policy "midad_profiles_upsert_own" on public.midad_profiles
  for insert to authenticated with check (auth.uid() = id);

drop policy if exists "midad_profiles_update_own" on public.midad_profiles;
create policy "midad_profiles_update_own" on public.midad_profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- User Cloud Backups: strictly private to owner
drop policy if exists "midad_backups_own" on public.midad_user_backups;
create policy "midad_backups_own" on public.midad_user_backups
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Shelves: owner full access; friends can view when owner has share_library = true
drop policy if exists "midad_shelves_own" on public.midad_shelves;
create policy "midad_shelves_own" on public.midad_shelves
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "midad_shelves_friends_read" on public.midad_shelves;
create policy "midad_shelves_friends_read" on public.midad_shelves
  for select to authenticated using (
    auth.uid() = user_id
    or (
      exists (select 1 from public.midad_profiles p where p.id = user_id and p.share_library = true)
      and exists (
        select 1 from public.midad_friendships f
        where f.status = 'accepted'
          and ((f.requester_id = auth.uid() and f.addressee_id = user_id)
            or (f.addressee_id = auth.uid() and f.requester_id = user_id))
      )
    )
  );

-- Friendships: involved users can read/insert/delete
drop policy if exists "midad_friendships_rw" on public.midad_friendships;
create policy "midad_friendships_rw" on public.midad_friendships
  for all to authenticated
  using (auth.uid() = requester_id or auth.uid() = addressee_id)
  with check (auth.uid() = requester_id or auth.uid() = addressee_id);

-- Cheers & Nudges: sender inserts, recipient/sender can read
drop policy if exists "midad_cheers_rw" on public.midad_cheers;
create policy "midad_cheers_rw" on public.midad_cheers
  for select to authenticated using (auth.uid() = from_user_id or auth.uid() = to_user_id);

-- Optional upgrade migration for status_bio (safe to run anytime):
-- alter table public.midad_profiles add column if not exists status_bio text default '';

drop policy if exists "midad_cheers_insert" on public.midad_cheers;
create policy "midad_cheers_insert" on public.midad_cheers
  for insert to authenticated with check (auth.uid() = from_user_id);
