-- Vision Board V7: one private snapshot per authenticated user.
-- Run this file in the Supabase SQL Editor before enabling cloud sync.

create table if not exists public.vision_board_snapshots (
  user_id uuid primary key references auth.users (id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.vision_board_snapshots enable row level security;

-- Grant API access to authenticated users; RLS still limits rows to their owner.
grant select, insert, update on public.vision_board_snapshots to authenticated;

-- Idempotent policy setup. Each account can only access its own row.
drop policy if exists "Users can read their own vision board" on public.vision_board_snapshots;
create policy "Users can read their own vision board"
  on public.vision_board_snapshots
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own vision board" on public.vision_board_snapshots;
create policy "Users can create their own vision board"
  on public.vision_board_snapshots
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own vision board" on public.vision_board_snapshots;
create policy "Users can update their own vision board"
  on public.vision_board_snapshots
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
