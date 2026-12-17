begin;
create table if not exists public.petal_resident_parcels (
  tracking_code text primary key check (tracking_code ~ '^PETAL-[A-Z0-9]{3,12}$'),
  recipient_id uuid not null references public.fawn_residents(user_id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  stages text[] not null check (cardinality(stages) between 1 and 12),
  current_stage integer not null check (current_stage >= 0 and current_stage < cardinality(stages)),
  created_at timestamptz not null default now()
);
alter table public.petal_resident_parcels enable row level security;
revoke all on public.petal_resident_parcels from public, anon, authenticated;
grant select on public.petal_resident_parcels to authenticated;
drop policy if exists petal_parcel_recipient on public.petal_resident_parcels;
create policy petal_parcel_recipient on public.petal_resident_parcels for select to authenticated
  using (recipient_id = (select auth.uid()));
insert into public.petal_resident_parcels(tracking_code,recipient_id,title,stages,current_stage)
select 'PETAL-311', r.user_id, 'Fawn’s chirping parcel',
  array['Accepted at the woodland counter','Sorted into the Clover Lane bag','Waiting for Fawn at Petal Post'],2
from public.fawn_residents r join public.fawn_owner o using(user_id)
on conflict (tracking_code) do nothing;
commit;
