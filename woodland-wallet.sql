begin;
alter table public.fawn_residents add column if not exists birth_day smallint
  check (birth_day between 1 and 31);
grant insert (birth_day), update (birth_day) on public.fawn_residents to authenticated;

create table if not exists public.fawn_owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users(id) on delete cascade
);
alter table public.fawn_owner enable row level security;
revoke all on public.fawn_owner from public, anon, authenticated;

create or replace function public.fawn_pick_number() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.birth_day is not null and (new.birth_month is null or new.birth_day >
      extract(day from (make_date(new.birth_year, new.birth_month, 1) + interval '1 month - 1 day'))) then
    raise exception 'Choose a day that exists in that month.';
  end if;
  if tg_op = 'UPDATE' and old.custom_phone like '79%' and
     (new.custom_phone is null or new.custom_phone = old.custom_phone) then
    new.custom_phone := old.custom_phone;
    return new;
  end if;
  if new.custom_phone like '79%' then
    raise exception 'Custom numbers start with 71 through 78.';
  end if;
  if new.custom_phone is null then
    perform pg_catalog.pg_advisory_xact_lock(982431);
    loop
      new.custom_phone := '79' || pg_catalog.lpad(pg_catalog.floor(pg_catalog.random()*1000000)::text,6,'0');
      exit when not exists (select 1 from public.fawn_residents where phone_number = new.custom_phone);
    end loop;
  end if;
  return new;
end;
$$;
drop trigger if exists fawn_pick_number on public.fawn_residents;
create trigger fawn_pick_number before insert or update on public.fawn_residents
for each row execute function public.fawn_pick_number();
revoke all on function public.fawn_pick_number() from public, anon, authenticated;
update public.fawn_residents set custom_phone = null where custom_phone is null;

create table if not exists public.woodland_wallets (
  user_id uuid primary key references public.fawn_residents(user_id) on delete cascade,
  card_number text not null unique,
  balance_cents bigint not null default 10000 check (balance_cents >= 0),
  last_deposit date
);
create table if not exists public.woodland_wallet_activity (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.woodland_wallets(user_id) on delete cascade,
  label text not null,
  cents bigint not null,
  created_at timestamptz not null default now()
);
create index if not exists woodland_activity_owner_date
  on public.woodland_wallet_activity(user_id, created_at desc);
alter table public.woodland_wallets enable row level security;
alter table public.woodland_wallet_activity enable row level security;
revoke all on public.woodland_wallets, public.woodland_wallet_activity from public, anon, authenticated;

create or replace function public.woodland_init_wallet(person uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(person::text, 34));
  while not exists (select 1 from public.woodland_wallets where user_id = person) loop
    insert into public.woodland_wallets(user_id, card_number)
      values (person, 'WC-' || pg_catalog.lpad(pg_catalog.floor(pg_catalog.random()*1000000000)::text,9,'0')
        || pg_catalog.lpad(pg_catalog.floor(pg_catalog.random()*1000000000)::text,9,'0'))
      on conflict do nothing;
    if found then
      insert into public.woodland_wallet_activity(user_id,label,cents) values (person,'Opening deposit',10000);
    end if;
  end loop;
end;
$$;
revoke all on function public.woodland_init_wallet(uuid) from public, anon, authenticated;

create or replace function public.woodland_wallet(
  p_action text default 'read', p_reference text default '', p_cents integer default 0
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  target uuid;
  unlimited boolean;
  cost integer;
  item text;
  today date := (pg_catalog.now() at time zone 'America/Barbados')::date;
  account public.woodland_wallets%rowtype;
  activity jsonb;
begin
  if me is null or not exists (select 1 from public.fawn_residents where user_id = me) then
    raise exception 'Create your Resident ID first.';
  end if;
  select exists (select 1 from public.fawn_owner where user_id = me) into unlimited;
  if p_action = 'transfer' then
    if p_cents is null or p_cents not between 1 and 10000 then raise exception 'Enter a transfer from $0.01 to $100.00.'; end if;
    if p_reference ~ '^PCW-[0-9]{8}$' then
      select user_id into target from public.fawn_residents where resident_no = pg_catalog.substring(p_reference,5)::bigint;
    end if;
    if target is null or target = me then raise exception 'Check the recipient’s Resident ID.'; end if;
    perform public.woodland_init_wallet(least(me,target));
    perform public.woodland_init_wallet(greatest(me,target));
    perform 1 from public.woodland_wallets where user_id in (me,target) order by user_id for update;
  else
    perform public.woodland_init_wallet(me);
    if p_action <> 'read' then
      perform 1 from public.woodland_wallets where user_id = me for update;
    end if;
  end if;
  select * into account from public.woodland_wallets where user_id = me;

  if p_action = 'buy' then
    case p_reference
      when 'berries' then cost := 650; item := 'Basket of strawberries';
      when 'milk' then cost := 425; item := 'Bottle of oat milk';
      when 'bread' then cost := 500; item := 'Little sourdough loaf';
      when 'jam' then cost := 725; item := 'Jar of raspberry jam';
      else raise exception 'That item is unavailable.';
    end case;
    if not unlimited and account.balance_cents < cost then raise exception 'Your balance is too low for this purchase.'; end if;
    if not unlimited then update public.woodland_wallets set balance_cents = balance_cents-cost where user_id = me; end if;
    insert into public.woodland_wallet_activity(user_id,label,cents) values (me,'Clover Corner · ' || item,-cost);
  elsif p_action = 'transfer' then
    if not unlimited and account.balance_cents < p_cents then raise exception 'Your balance is too low for this transfer.'; end if;
    if not unlimited then update public.woodland_wallets set balance_cents = balance_cents-p_cents where user_id = me; end if;
    update public.woodland_wallets set balance_cents = balance_cents+p_cents where user_id = target;
    insert into public.woodland_wallet_activity(user_id,label,cents)
      values (me,'Transfer to ' || p_reference,-p_cents),(target,'Transfer received',p_cents);
  elsif p_action = 'deposit' then
    if unlimited then raise exception 'Your card already has an unlimited balance.'; end if;
    if account.last_deposit = today then raise exception 'You’ve already collected today’s $10 deposit.'; end if;
    update public.woodland_wallets set last_deposit = today,balance_cents=balance_cents+1000 where user_id=me;
    insert into public.woodland_wallet_activity(user_id,label,cents) values (me,'Daily deposit',1000);
  elsif p_action is distinct from 'read' then
    raise exception 'Unknown wallet action.';
  end if;
  select * into account from public.woodland_wallets where user_id = me;
  select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(a) order by a.created_at desc,a.id desc),'[]'::jsonb)
    into activity from (select id,label,cents,created_at from public.woodland_wallet_activity where user_id=me
      order by created_at desc,id desc limit 50) a;
  return pg_catalog.jsonb_build_object('card', account.card_number,'balance',account.balance_cents,
    'unlimited',unlimited,'activity',activity);
end;
$$;
revoke all on function public.woodland_wallet(text,text,integer) from public, anon, authenticated;
grant execute on function public.woodland_wallet(text,text,integer) to authenticated;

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
  elsif p_kind = 'text' and address = '86142739' then
    select r.* into target from public.fawn_residents r join public.fawn_owner o using (user_id);
  elsif p_kind = 'text' and address ~ '^7[0-9]{7}$' then
    select * into target from public.fawn_residents where phone_number = address;
  end if;
  if target.user_id is null or target.user_id = author.user_id then
    raise exception 'Check the recipient address and try again.';
  end if;

  insert into public.fawn_messages (sender, recipient, kind, sender_address, recipient_address, sender_name, subject, body)
  values (author.user_id, target.user_id, p_kind,
    case when p_kind = 'letter' then 'PCW-' || pg_catalog.lpad(author.resident_no::text, 8, '0') when exists (select 1 from public.fawn_owner where user_id = author.user_id) then '86142739'
         else author.phone_number end,
    address, author.display_name, coalesce(p_subject, ''), pg_catalog.btrim(p_body));
end;
$$;

revoke all on function public.fawn_send(text,text,text,text) from public, anon, authenticated;
grant execute on function public.fawn_send(text,text,text,text) to authenticated;
commit;
