-- Enum for roles
create type public.app_role as enum ('candidate', 'recruiter');

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role app_role not null default 'candidate',
  headline text,
  bio text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'role')::app_role, 'candidate')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- updated_at trigger
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Recordings
create table public.recordings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  questions jsonb not null default '[]'::jsonb,
  storage_path text not null,
  duration_seconds int,
  scores jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.recordings enable row level security;

create policy "recordings_select_own" on public.recordings for select using (auth.uid() = user_id);
create policy "recordings_insert_own" on public.recordings for insert with check (auth.uid() = user_id);
create policy "recordings_delete_own" on public.recordings for delete using (auth.uid() = user_id);

create index recordings_user_idx on public.recordings(user_id, created_at desc);

-- Private storage bucket for interview videos
insert into storage.buckets (id, name, public) values ('recordings', 'recordings', false);

create policy "recordings_storage_read_own" on storage.objects for select
  using (bucket_id = 'recordings' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "recordings_storage_insert_own" on storage.objects for insert
  with check (bucket_id = 'recordings' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "recordings_storage_delete_own" on storage.objects for delete
  using (bucket_id = 'recordings' and auth.uid()::text = (storage.foldername(name))[1]);