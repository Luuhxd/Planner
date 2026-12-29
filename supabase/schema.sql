create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null,
  title text not null check (char_length(title) between 1 and 200),
  notes text, date date, end_date date, time time, status text,
  done int check (done >= 0), total int check (total >= 0),
  created_at timestamptz not null default now()
);
alter table public.items enable row level security;
create policy "somente o dono" on public.items for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.items to authenticated;
alter publication supabase_realtime add table public.items;
