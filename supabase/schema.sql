-- =============================================================================
-- QuadPop Campus Marketplace - Supabase Schema, Auth Guard, Storage & RLS
-- Run this SQL in your Supabase Dashboard -> SQL Editor
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Allowed college domains (extendable by admins without redeploying)
create table if not exists public.allowed_email_domains (
  pattern text primary key,
  description text,
  created_at timestamptz not null default now()
);

insert into public.allowed_email_domains (pattern, description) values
  ('.edu', 'US and international .edu institutions'),
  ('.ac.in', 'Indian academic institutions'),
  ('.edu.in', 'Indian educational institutions'),
  ('rscoe.edu.in', 'RSCOE campus email domain'),
  ('jspmrscoe.edu.in', 'JSPM RSCOE campus email domain'),
  ('.edu.au', 'Australian educational institutions'),
  ('.ac.uk', 'UK academic institutions')
on conflict (pattern) do nothing;

-- 2. Profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  campus_name text not null default 'Main Campus',
  dorm_or_major text not null default 'Student',
  avatar_color text not null default '#6C3BFF',
  is_admin boolean not null default false,
  is_blocked boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Server-side college email enforcement on auth.users signup
create or replace function public.enforce_college_email_on_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  email_domain text;
  is_allowed boolean;
begin
  if new.email is null or position('@' in new.email) = 0 then
    raise exception 'A valid college email address is required.';
  end if;

  email_domain := lower(split_part(new.email, '@', 2));

  select exists (
    select 1
    from public.allowed_email_domains d
    where
      (left(d.pattern, 1) = '.' and (email_domain like '%' || d.pattern or email_domain = substr(d.pattern, 2)))
      or (left(d.pattern, 1) <> '.' and email_domain = lower(d.pattern))
  ) into is_allowed;

  if not coalesce(is_allowed, false) then
    raise exception 'Only verified college email addresses (.edu, .ac.in, .edu.in, etc.) can register.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_college_email on auth.users;
create trigger trg_enforce_college_email
  before insert on auth.users
  for each row execute function public.enforce_college_email_on_signup();

-- 4. Auto-create profile when user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  palette text[] := array['#6C3BFF', '#FF5A36', '#00C47D', '#FF3B8B', '#06B6D4', '#FFB020'];
  chosen_color text;
begin
  chosen_color := palette[1 + (abs(hashtext(new.id::text)) % array_length(palette, 1))];
  insert into public.profiles (id, email, full_name, campus_name, dorm_or_major, avatar_color)
  values (
    new.id,
    lower(new.email),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'campus_name'), ''), split_part(new.email, '@', 2)),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'dorm_or_major'), ''), 'Student'),
    chosen_color
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. Listings table
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 3),
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  category text not null,
  condition text not null,
  pickup_location text not null default 'Campus Center',
  images text[] not null default '{}',
  status text not null default 'available' check (status in ('available', 'sold', 'removed')),
  removed_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_listings_status_created on public.listings (status, created_at desc);
create index if not exists idx_listings_category on public.listings (category);
create index if not exists idx_listings_seller on public.listings (seller_id);

-- 6. Wishlists table
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, listing_id)
);

-- 7. Conversations & Messages for real-time buyer-seller chat
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  last_message_text text not null default '',
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (listing_id, buyer_id, seller_id),
  check (buyer_id <> seller_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(trim(body)) > 0),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_conversation on public.messages (conversation_id, created_at asc);

-- 8. Reports table for flagging spam listings
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now(),
  unique (listing_id, reporter_id)
);

-- Helper functions for RLS
create or replace function public.is_current_user_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select is_admin and not is_blocked from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_current_user_active()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select not is_blocked from public.profiles where id = auth.uid()), false);
$$;

-- Enable RLS
alter table public.allowed_email_domains enable row level security;
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.wishlists enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;

-- Policies: allowed_email_domains
create policy "Public read allowed domains" on public.allowed_email_domains
  for select using (true);

-- Policies: profiles
drop policy if exists "Anyone signed in can view profiles" on public.profiles;
drop policy if exists "Anyone can view profiles" on public.profiles;
create policy "Anyone can view profiles" on public.profiles
  for select using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile fields" on public.profiles
  for update using (auth.uid() = id and public.is_current_user_active())
  with check (auth.uid() = id and is_admin = (select p.is_admin from public.profiles p where p.id = auth.uid())
    and is_blocked = (select p.is_blocked from public.profiles p where p.id = auth.uid()));

create policy "Admins can update any profile" on public.profiles
  for update using (public.is_current_user_admin());

-- Policies: listings
create policy "Authenticated users read non-removed listings or admins read all" on public.listings
  for select using (
    status <> 'removed'
    or seller_id = auth.uid()
    or public.is_current_user_admin()
  );

create policy "Active users can create listings" on public.listings
  for insert with check (
    auth.uid() = seller_id
    and public.is_current_user_active()
  );

create policy "Sellers or admins can update listings" on public.listings
  for update using (
    (auth.uid() = seller_id and public.is_current_user_active())
    or public.is_current_user_admin()
  );

create policy "Sellers or admins can delete listings" on public.listings
  for delete using (
    (auth.uid() = seller_id and public.is_current_user_active())
    or public.is_current_user_admin()
  );

-- Policies: wishlists
create policy "Users read own wishlist" on public.wishlists
  for select using (auth.uid() = user_id);

create policy "Active users modify own wishlist" on public.wishlists
  for insert with check (auth.uid() = user_id and public.is_current_user_active());

create policy "Users delete own wishlist" on public.wishlists
  for delete using (auth.uid() = user_id);

-- Policies: conversations
create policy "Participants read conversations" on public.conversations
  for select using (auth.uid() = buyer_id or auth.uid() = seller_id);

create policy "Active buyers start conversations" on public.conversations
  for insert with check (auth.uid() = buyer_id and public.is_current_user_active());

create policy "Participants update conversation metadata" on public.conversations
  for update using (auth.uid() = buyer_id or auth.uid() = seller_id);

-- Policies: messages
create policy "Participants read messages" on public.messages
  for select using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
    )
  );

create policy "Active participants send messages" on public.messages
  for insert with check (
    auth.uid() = sender_id
    and public.is_current_user_active()
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
    )
  );

create policy "Participants mark messages read" on public.messages
  for update using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
    )
  );

-- Policies: reports
create policy "Admins and reporters read reports" on public.reports
  for select using (auth.uid() = reporter_id or public.is_current_user_admin());

create policy "Active users create reports" on public.reports
  for insert with check (auth.uid() = reporter_id and public.is_current_user_active());

-- 9. Trigger to keep conversation.last_message_text & last_message_at synced
create or replace function public.sync_conversation_last_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversations
  set last_message_text = left(new.body, 140),
      last_message_at = new.created_at
  where id = new.conversation_id;
  return new;
end;
$$;

drop trigger if exists trg_sync_conversation_last_message on public.messages;
create trigger trg_sync_conversation_last_message
  after insert on public.messages
  for each row execute function public.sync_conversation_last_message();

-- 10. Storage Bucket for Listing Photos
insert into storage.buckets (id, name, public)
values ('listing-images', 'listing-images', true)
on conflict (id) do nothing;

create policy "Public read listing images" on storage.objects
  for select using (bucket_id = 'listing-images');

create policy "Active users upload own listing images" on storage.objects
  for insert with check (
    bucket_id = 'listing-images'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.is_current_user_active()
  );

create policy "Owners or admins delete listing images" on storage.objects
  for delete using (
    bucket_id = 'listing-images'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_current_user_admin()
    )
  );

-- 11. Realtime publications for live chat, listings, wishlists & profiles
alter table public.listings replica identity full;
alter table public.conversations replica identity full;
alter table public.messages replica identity full;
alter table public.wishlists replica identity full;
alter table public.profiles replica identity full;
alter table public.reports replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.conversations;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.listings;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.wishlists;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.profiles;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.reports;
exception when duplicate_object then null;
end $$;
