begin;

alter table public.woodland_wallets add column if not exists cash_cents bigint not null default 0 check (cash_cents >= 0);
alter table public.woodland_wallets add column if not exists card_pin text not null
  default lpad(floor(random()*10000)::text,4,'0') check (card_pin ~ '^[0-9]{4}$');

-- Random resident IDs use the eight-digit range. Existing addresses are migrated with their letters.
alter table public.fawn_residents alter column resident_no drop identity if exists;
create temporary table fawn_address_changes(old_no bigint,new_no bigint) on commit drop;
do $$
declare old_id bigint; new_id bigint;
begin
  perform pg_catalog.pg_advisory_xact_lock(982432);
  for old_id in select resident_no from public.fawn_residents where resident_no < 10000000 loop
    loop
      new_id := 10000000 + floor(random()*90000000)::bigint;
      exit when not exists (select 1 from public.fawn_residents where resident_no = new_id);
    end loop;
    update public.fawn_residents set resident_no=new_id where resident_no=old_id;
    insert into fawn_address_changes values(old_id,new_id);
  end loop;
end;
$$;
update public.fawn_messages m set sender_address='PCW-' || c.new_no
  from fawn_address_changes c where m.kind='letter' and m.sender_address='PCW-' || lpad(c.old_no::text,8,'0');
update public.fawn_messages m set recipient_address='PCW-' || c.new_no
  from fawn_address_changes c where m.kind='letter' and m.recipient_address='PCW-' || lpad(c.old_no::text,8,'0');

create or replace function public.fawn_pick_number() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.birth_day is not null and (new.birth_month is null or new.birth_day >
      extract(day from (make_date(new.birth_year, new.birth_month, 1) + interval '1 month - 1 day'))) then
    raise exception 'Choose a day that exists in that month.';
  end if;
  if tg_op = 'INSERT' then
    perform pg_catalog.pg_advisory_xact_lock(982432);
    loop
      new.resident_no := 10000000 + pg_catalog.floor(pg_catalog.random()*90000000)::bigint;
      exit when not exists (select 1 from public.fawn_residents where resident_no=new.resident_no);
    end loop;
  end if;
  if tg_op = 'UPDATE' and old.custom_phone like '79%' then
    new.custom_phone := old.custom_phone;
    return new;
  end if;
  perform pg_catalog.pg_advisory_xact_lock(982431);
  loop
    new.custom_phone := '79' || pg_catalog.lpad(pg_catalog.floor(pg_catalog.random()*1000000)::text,6,'0');
    exit when not exists (select 1 from public.fawn_residents where phone_number=new.custom_phone);
  end loop;
  return new;
end;
$$;
revoke insert (custom_phone), update (custom_phone) on public.fawn_residents from authenticated;
alter table public.fawn_residents drop constraint if exists fawn_residents_sex_check;
alter table public.fawn_residents add constraint fawn_residents_sex_check check (sex in ('Female','Male','Unspecified','None'));
create temporary table fawn_phone_changes as select user_id,phone_number as old_phone from public.fawn_residents where custom_phone is null or custom_phone not like '79%';
update public.fawn_residents set custom_phone=null where user_id in (select user_id from fawn_phone_changes);
update public.fawn_messages m set sender_address=r.phone_number
  from fawn_phone_changes c join public.fawn_residents r using(user_id)
  where m.kind='text' and m.sender=c.user_id and m.sender_address=c.old_phone;
update public.fawn_messages m set recipient_address=r.phone_number
  from fawn_phone_changes c join public.fawn_residents r using(user_id)
  where m.kind='text' and m.recipient=c.user_id and m.recipient_address=c.old_phone;
drop table fawn_phone_changes;

create table if not exists public.woodland_owned_clothes (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.fawn_residents(user_id) on delete cascade,
  name text not null,
  image_path text
);
alter table public.woodland_owned_clothes enable row level security;
revoke all on public.woodland_owned_clothes from public, anon, authenticated;
grant select on public.woodland_owned_clothes to authenticated;
drop policy if exists woodland_read_clothes on public.woodland_owned_clothes;
create policy woodland_read_clothes on public.woodland_owned_clothes for select to authenticated
  using (user_id=(select auth.uid()));

create or replace function public.woodland_counter(
  p_action text default 'read', p_item text default '', p_amount integer default 0,
  p_card text default '', p_pin text default ''
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  account public.woodland_wallets%rowtype;
  unlimited boolean;
  cost integer;
  item text;
  change_cents integer := 0;
begin
  if me is null or not exists (select 1 from public.fawn_residents where user_id=me) then
    raise exception 'Create your Resident ID first.';
  end if;
  perform public.woodland_init_wallet(me);
  select * into account from public.woodland_wallets where user_id=me for update;
  select exists(select 1 from public.fawn_owner where user_id=me) into unlimited;
  if p_action in ('withdraw','deposit','atm_balance') then
    if upper(regexp_replace(coalesce(p_card,''),'[[:space:]-]','','g')) <>
          replace(account.card_number,'-','') or p_pin is distinct from account.card_pin then
      raise exception 'Check your Woodland card number and PIN.';
    end if;
    if p_action <> 'atm_balance' and (p_amount is null or p_amount not between 1 and 100000) then
      raise exception 'Choose an amount from $0.01 to $1,000.00.';
    end if;
    if p_action='withdraw' then
      if not unlimited and account.balance_cents < p_amount then raise exception 'There aren’t enough funds in the bank.'; end if;
      update public.woodland_wallets set balance_cents=balance_cents-case when unlimited then 0 else p_amount end,
        cash_cents=cash_cents+p_amount where user_id=me;
      insert into public.woodland_wallet_activity(user_id,label,cents) values(me,'Cash withdrawal',-p_amount);
    elsif p_action='deposit' then
      if account.cash_cents < p_amount then raise exception 'There isn’t enough cash in your wallet.'; end if;
      update public.woodland_wallets set balance_cents=balance_cents+p_amount,cash_cents=cash_cents-p_amount where user_id=me;
      insert into public.woodland_wallet_activity(user_id,label,cents) values(me,'Cash deposit',p_amount);
    end if;
  elsif p_action in ('buy_cash','buy_card') then
    case p_item
      when 'berries' then cost:=650; item:='Basket of strawberries';
      when 'milk' then cost:=425; item:='Bottle of oat milk';
      when 'bread' then cost:=500; item:='Little sourdough loaf';
      when 'jam' then cost:=725; item:='Jar of raspberry jam';
      else raise exception 'That item is unavailable.';
    end case;
    if p_action='buy_cash' then
      if p_amount is null or p_amount < cost then raise exception 'Enter enough cash to cover the purchase.'; end if;
      if p_amount > account.cash_cents then raise exception 'There isn’t that much cash in your wallet.'; end if;
      change_cents:=p_amount-cost;
      update public.woodland_wallets set cash_cents=cash_cents-cost where user_id=me;
    else
      if not unlimited and account.balance_cents<cost then raise exception 'Your bank balance is too low.'; end if;
      if not unlimited then update public.woodland_wallets set balance_cents=balance_cents-cost where user_id=me; end if;
    end if;
    insert into public.woodland_wallet_activity(user_id,label,cents)
      values(me,'Clover Corner · ' || item || case when p_action='buy_cash' then ' (cash)' else ' (card)' end,-cost);
  elsif p_action is distinct from 'read' then
    raise exception 'Unknown counter action.';
  end if;
  select * into account from public.woodland_wallets where user_id=me;
  if p_action='read' then
    return pg_catalog.jsonb_build_object('pin',account.card_pin,'cash',account.cash_cents);
  end if;
  return pg_catalog.jsonb_build_object('cash',account.cash_cents,'balance',account.balance_cents,'unlimited',unlimited,'change',change_cents);
end;
$$;
revoke all on function public.woodland_counter(text,text,integer,text,text) from public, anon, authenticated;
grant execute on function public.woodland_counter(text,text,integer,text,text) to authenticated;
commit;
