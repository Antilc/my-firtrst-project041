-- expense-lab cloud sync (run once in Supabase SQL editor)
-- One JSON document per authenticated user; Row Level Security keeps users isolated.

create table if not exists public.expense_lab_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.expense_lab_state enable row level security;

drop policy if exists "expense_lab_select_own" on public.expense_lab_state;
create policy "expense_lab_select_own"
  on public.expense_lab_state for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "expense_lab_insert_own" on public.expense_lab_state;
create policy "expense_lab_insert_own"
  on public.expense_lab_state for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "expense_lab_update_own" on public.expense_lab_state;
create policy "expense_lab_update_own"
  on public.expense_lab_state for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
