begin;

create table if not exists public.fawn_resident_moods (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  entry_date date not null check (entry_date between date '1900-01-01' and date '2199-12-31'),
  mood text not null check (mood in ('Amazing','Good','Okay','Sad','Stressed','Overwhelmed','Calm','Tired','Grateful')),
  note text not null default '' check (char_length(note) <= 1000),
  primary key (user_id, entry_date)
);

alter table public.fawn_resident_moods enable row level security;
revoke all on public.fawn_resident_moods from public, anon, authenticated;
grant select, insert, update, delete on public.fawn_resident_moods to authenticated;
drop policy if exists resident_mood_self on public.fawn_resident_moods;
create policy resident_mood_self on public.fawn_resident_moods to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create or replace function public.fawn_public_moods()
returns table (entry_date date, mood text, note text)
language sql stable security definer set search_path = ''
as $$
  select m.entry_date, m.mood, m.note
  from public.fawn_resident_moods m
  join public.fawn_owner o on o.user_id = m.user_id
  order by m.entry_date desc;
$$;
revoke all on function public.fawn_public_moods() from public, anon, authenticated;
grant execute on function public.fawn_public_moods() to anon, authenticated;

create or replace function public.fawn_moods_are_public()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.fawn_owner where user_id = auth.uid());
$$;
revoke all on function public.fawn_moods_are_public() from public, anon, authenticated;
grant execute on function public.fawn_moods_are_public() to authenticated;

commit;
