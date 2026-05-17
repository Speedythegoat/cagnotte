-- Paste this whole file in the Supabase SQL Editor and run it.
-- Idempotent: safe to re-run.

-- 1. PROFILES (mirrors auth.users with display info)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text,
  avatar_url text,
  revolut_handle text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_read_all_auth" on public.profiles;
create policy "profiles_read_all_auth" on public.profiles
  for select to authenticated using (true);

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. LISTS
create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  is_group boolean not null default true,
  currency text not null default 'EUR',
  created_at timestamptz not null default now()
);

alter table public.lists enable row level security;

-- 3. LIST_MEMBERS
create table if not exists public.list_members (
  list_id uuid not null references public.lists(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  joined_at timestamptz not null default now(),
  primary key (list_id, user_id)
);

alter table public.list_members enable row level security;

-- Helper: is the current user a member of a list?
create or replace function public.is_list_member(p_list uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists(select 1 from public.list_members where list_id = p_list and user_id = auth.uid());
$$;

drop policy if exists "lists_read_members" on public.lists;
create policy "lists_read_members" on public.lists
  for select to authenticated using (public.is_list_member(id));

drop policy if exists "lists_insert_auth" on public.lists;
create policy "lists_insert_auth" on public.lists
  for insert to authenticated with check (owner_id = auth.uid());

drop policy if exists "lists_update_owner" on public.lists;
create policy "lists_update_owner" on public.lists
  for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "lists_delete_owner" on public.lists;
create policy "lists_delete_owner" on public.lists
  for delete to authenticated using (owner_id = auth.uid());

drop policy if exists "members_read_if_member" on public.list_members;
create policy "members_read_if_member" on public.list_members
  for select to authenticated using (public.is_list_member(list_id));

drop policy if exists "members_insert_owner" on public.list_members;
create policy "members_insert_owner" on public.list_members
  for insert to authenticated with check (
    exists(select 1 from public.lists where id = list_id and owner_id = auth.uid())
    or user_id = auth.uid()
  );

drop policy if exists "members_delete_owner" on public.list_members;
create policy "members_delete_owner" on public.list_members
  for delete to authenticated using (
    exists(select 1 from public.lists where id = list_id and owner_id = auth.uid())
    or user_id = auth.uid()
  );

-- Auto-add owner as member when list is created
create or replace function public.add_owner_as_member()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.list_members (list_id, user_id, role)
  values (new.id, new.owner_id, 'owner')
  on conflict do nothing;
  return new;
end; $$;

drop trigger if exists on_list_created on public.lists;
create trigger on_list_created
  after insert on public.lists
  for each row execute function public.add_owner_as_member();

-- 4. ITEMS
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists(id) on delete cascade,
  url text,
  title text not null,
  image_url text,
  price numeric(12,2),
  status text not null default 'proposed' check (status in ('proposed','validated','bought')),
  paid_by uuid references public.profiles(id) on delete set null,
  beneficiaries uuid[] not null default '{}',
  created_by uuid not null references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.items enable row level security;

drop policy if exists "items_read_members" on public.items;
create policy "items_read_members" on public.items
  for select to authenticated using (public.is_list_member(list_id));

drop policy if exists "items_insert_members" on public.items;
create policy "items_insert_members" on public.items
  for insert to authenticated with check (public.is_list_member(list_id) and created_by = auth.uid());

drop policy if exists "items_update_members" on public.items;
create policy "items_update_members" on public.items
  for update to authenticated using (public.is_list_member(list_id)) with check (public.is_list_member(list_id));

drop policy if exists "items_delete_members" on public.items;
create policy "items_delete_members" on public.items
  for delete to authenticated using (public.is_list_member(list_id));

-- 5. NOTIFICATION PREFERENCES (per user, per list)
create table if not exists public.notif_prefs (
  user_id uuid not null references public.profiles(id) on delete cascade,
  list_id uuid not null references public.lists(id) on delete cascade,
  email_on_add boolean not null default true,
  primary key (user_id, list_id)
);

alter table public.notif_prefs enable row level security;

drop policy if exists "prefs_read_self" on public.notif_prefs;
create policy "prefs_read_self" on public.notif_prefs
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "prefs_upsert_self" on public.notif_prefs;
create policy "prefs_upsert_self" on public.notif_prefs
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Default pref row when joining a list
create or replace function public.create_default_pref()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notif_prefs (user_id, list_id, email_on_add)
  values (new.user_id, new.list_id, true)
  on conflict do nothing;
  return new;
end; $$;

drop trigger if exists on_member_added on public.list_members;
create trigger on_member_added
  after insert on public.list_members
  for each row execute function public.create_default_pref();
