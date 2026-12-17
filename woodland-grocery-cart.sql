begin;

create table if not exists public.woodland_grocery_receipts (
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  receipt jsonb not null,
  primary key(user_id,request_id)
);
alter table public.woodland_grocery_receipts enable row level security;
revoke all on public.woodland_grocery_receipts from public, anon, authenticated;

create or replace function public.woodland_grocery_checkout(
  p_request uuid, p_codes text[], p_payment text, p_tender integer
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  wallet public.woodland_wallets%rowtype;
  unlimited boolean;
  receipt jsonb;
  lines jsonb;
  matched integer;
  total integer;
  change_amount integer := 0;
begin
  if me is null or not exists (select 1 from public.fawn_residents where user_id=me) then
    raise exception 'Create your Resident ID first.';
  end if;
  if p_request is null or coalesce(pg_catalog.cardinality(p_codes),0) not between 1 and 40
     or p_payment is null or p_payment not in ('buy_card','buy_cash') then
    raise exception 'Check your cart and payment choice.';
  end if;
  perform public.woodland_init_wallet(me);
  select * into wallet from public.woodland_wallets where user_id=me for update;
  select r.receipt into receipt from public.woodland_grocery_receipts r where r.user_id=me and r.request_id=p_request;
  if found then return receipt; end if;

  select coalesce(sum(q.quantity),0), coalesce(sum(q.quantity*q.cents),0),
    pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('name',q.name,'quantity',q.quantity,'cents',q.cents) order by q.name)
    into matched,total,lines
    from (
      select c.code,c.name,c.cents,count(*)::integer as quantity
      from pg_catalog.unnest(p_codes) as item(code)
      join public.woodland_shop_catalog c on c.code=item.code and c.department='grocery'
      group by c.code,c.name,c.cents
    ) q;
  if matched <> pg_catalog.cardinality(p_codes) then raise exception 'One of these groceries is unavailable.'; end if;
  select exists(select 1 from public.fawn_owner where user_id=me) into unlimited;
  if p_payment='buy_cash' then
    if p_tender is null or p_tender < total then raise exception 'Enter enough cash to cover the order.'; end if;
    if p_tender > wallet.cash_cents then raise exception 'There isn’t that much cash in your wallet.'; end if;
    change_amount := p_tender-total;
    update public.woodland_wallets set cash_cents=cash_cents-total where user_id=me returning * into wallet;
  elsif not unlimited then
    if wallet.balance_cents < total then raise exception 'Your bank balance is too low.'; end if;
    update public.woodland_wallets set balance_cents=balance_cents-total where user_id=me returning * into wallet;
  end if;
  insert into public.woodland_wallet_activity(user_id,label,cents)
    values(me,'Clover Corner · ' || matched || case when p_payment='buy_cash' then ' groceries (cash)' else ' groceries (card)' end,-total);
  receipt := pg_catalog.jsonb_build_object(
    'id',p_request,'created',pg_catalog.now(),'items',lines,'total',total,
    'payment',p_payment,'change',change_amount,'cash',wallet.cash_cents
  );
  insert into public.woodland_grocery_receipts (user_id,request_id,receipt) values(me,p_request,receipt);
  return receipt;
end;
$$;
revoke all on function public.woodland_grocery_checkout(uuid,text[],text,integer) from public, anon, authenticated;
grant execute on function public.woodland_grocery_checkout(uuid,text[],text,integer) to authenticated;
commit;
