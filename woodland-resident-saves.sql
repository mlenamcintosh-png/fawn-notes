-- Fawn Notes account storage for character designs and library loans.
-- The site should continue to use browser saves until the client sync is connected.
begin;

create table if not exists public.woodland_resident_saves (
  resident_id uuid not null default auth.uid()
    references public.fawn_residents(user_id) on delete cascade,
  save_name text not null check (save_name in ('character', 'library_loans')),
  payload jsonb not null,
  primary key (resident_id, save_name),
  constraint woodland_resident_save_payload check (
    octet_length(payload::text) <= 65536
    and case save_name
      when 'character' then jsonb_typeof(payload) = 'object'
      when 'library_loans' then jsonb_typeof(payload) = 'array'
      else false
    end
  )
);

alter table public.woodland_resident_saves enable row level security;
revoke all on public.woodland_resident_saves from public, anon, authenticated;
grant select, insert, update, delete on public.woodland_resident_saves to authenticated;

drop policy if exists "Residents can manage their own saves" on public.woodland_resident_saves;
create policy "Residents can manage their own saves"
  on public.woodland_resident_saves
  for all to authenticated
  using (resident_id = (select auth.uid()))
  with check (resident_id = (select auth.uid()));

commit;
