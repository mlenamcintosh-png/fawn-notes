begin;
create table if not exists public.fawn_private_journal (
  user_id uuid not null default auth.uid() references public.fawn_residents(user_id) on delete cascade,
  entry_date date not null check (entry_date between date '1900-01-01' and date '2099-12-31'),
  body text not null default '' check (char_length(body) <= 12000),
  primary key (user_id, entry_date)
);
alter table public.fawn_private_journal enable row level security;
revoke all on public.fawn_private_journal from public, anon, authenticated;
grant select, insert, update on public.fawn_private_journal to authenticated;
drop policy if exists fawn_journal_read on public.fawn_private_journal;
create policy fawn_journal_read on public.fawn_private_journal for select to authenticated
  using (user_id=(select auth.uid()));
drop policy if exists fawn_journal_create on public.fawn_private_journal;
create policy fawn_journal_create on public.fawn_private_journal for insert to authenticated
  with check (user_id=(select auth.uid()));
drop policy if exists fawn_journal_update on public.fawn_private_journal;
create policy fawn_journal_update on public.fawn_private_journal for update to authenticated
  using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
commit;
