begin;

create table if not exists public.fawn_residents (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  resident_no bigint generated always as identity (maxvalue 99999999) unique,
  phone_serial bigint generated always as identity (maxvalue 999999),
  custom_phone text check (custom_phone ~ '^7[1-9][0-9]{6}$'),
  phone_number text generated always as (coalesce(custom_phone, '70' || lpad(phone_serial::text, 6, '0'))) stored unique,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 32),
  animal text not null check (char_length(btrim(animal)) between 1 and 30),
  birth_month smallint check (birth_month between 1 and 12),
  birth_year smallint not null default 2024 check (birth_year between 1900 and 2099),
  sex text not null check (sex in ('Female', 'Male', 'Unspecified')),
  photo text check (photo is null or (char_length(photo) <= 350000 and photo ~ '^data:image/webp;base64,[A-Za-z0-9+/=]+$'))
);

create table if not exists public.fawn_messages (
  id bigint generated always as identity primary key,
  sender uuid not null references public.fawn_residents(user_id) on delete cascade,
  recipient uuid not null references public.fawn_residents(user_id) on delete cascade,
  kind text not null check (kind in ('letter', 'text')),
  sender_address text not null,
  recipient_address text not null,
  sender_name text not null,
  subject text not null default '' check (char_length(subject) <= 100),
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  sent_at timestamptz not null default now(),
  check (sender <> recipient)
);

create index if not exists fawn_messages_sender_date on public.fawn_messages(sender, sent_at desc);
create index if not exists fawn_messages_recipient_date on public.fawn_messages(recipient, sent_at desc);

alter table public.fawn_residents enable row level security;
alter table public.fawn_messages enable row level security;
revoke all on public.fawn_residents, public.fawn_messages from anon, authenticated;
grant select on public.fawn_residents, public.fawn_messages to authenticated;
grant insert (display_name, animal, birth_month, birth_year, sex, photo, custom_phone)
  on public.fawn_residents to authenticated;
grant update (display_name, animal, birth_month, birth_year, sex, photo, custom_phone)
  on public.fawn_residents to authenticated;

drop policy if exists fawn_read_resident on public.fawn_residents;
create policy fawn_read_resident on public.fawn_residents for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists fawn_create_resident on public.fawn_residents;
create policy fawn_create_resident on public.fawn_residents for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists fawn_update_resident on public.fawn_residents;
create policy fawn_update_resident on public.fawn_residents for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists fawn_read_messages on public.fawn_messages;
create policy fawn_read_messages on public.fawn_messages for select to authenticated
  using ((select auth.uid()) in (sender, recipient));

create or replace function public.fawn_send(p_kind text, p_address text, p_subject text, p_body text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  author public.fawn_residents%rowtype;
  target public.fawn_residents%rowtype;
  address text := pg_catalog.upper(pg_catalog.btrim(p_address));
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if p_kind not in ('letter', 'text') or p_kind is null
     or coalesce(pg_catalog.char_length(pg_catalog.btrim(p_body)), 0) not between 1 and 2000
     or coalesce(pg_catalog.char_length(p_subject), 0) > 100 then
    raise exception 'Check your message length.';
  end if;
  select * into author from public.fawn_residents where user_id = auth.uid();
  if author.user_id is null then raise exception 'Create your Resident ID first.'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(author.user_id::text, 0));
  if (select count(*) from public.fawn_messages
      where sender = author.user_id and sent_at > pg_catalog.now() - interval '10 minutes') >= 20 then
    raise exception 'You have sent several messages. Try again in a few minutes.';
  end if;

  if p_kind = 'letter' and address ~ '^PCW-[0-9]{8}$' then
    select * into target from public.fawn_residents where resident_no = pg_catalog.substring(address, 5)::bigint;
  elsif p_kind = 'text' and address ~ '^7[0-9]{7}$' then
    select * into target from public.fawn_residents where phone_number = address;
  end if;
  if target.user_id is null or target.user_id = author.user_id then
    raise exception 'Check the recipient address and try again.';
  end if;

  insert into public.fawn_messages (sender, recipient, kind, sender_address, recipient_address, sender_name, subject, body)
  values (author.user_id, target.user_id, p_kind,
    case when p_kind = 'letter' then 'PCW-' || pg_catalog.lpad(author.resident_no::text, 8, '0') else author.phone_number end,
    address, author.display_name, coalesce(p_subject, ''), pg_catalog.btrim(p_body));
end;
$$;

revoke all on function public.fawn_send(text,text,text,text) from public, anon, authenticated;
grant execute on function public.fawn_send(text,text,text,text) to authenticated;
commit;
