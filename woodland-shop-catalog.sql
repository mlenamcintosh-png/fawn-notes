begin;
create table if not exists public.woodland_shop_catalog (
  code text primary key,
  name text not null,
  cents integer not null check (cents between 1 and 100000),
  department text not null check (department in ('grocery','fashion'))
);
alter table public.woodland_shop_catalog enable row level security;
revoke all on public.woodland_shop_catalog from public, anon, authenticated;
alter table public.woodland_owned_clothes add column if not exists product_code text references public.woodland_shop_catalog(code);
create unique index if not exists woodland_owned_clothes_product on public.woodland_owned_clothes(user_id,product_code);

insert into public.woodland_shop_catalog (code,name,cents,department) values
  ('y2k-01','Graphic baby tee',1200,'fashion'),
  ('y2k-02','Pink velour track jacket',1800,'fashion'),
  ('y2k-03','Denim miniskirt set',2400,'fashion'),
  ('y2k-04','Sport jacket and cami set',2200,'fashion'),
  ('y2k-05','Cargo miniskirt set',1500,'fashion'),
  ('y2k-06','Camo and rhinestone cami set',1950,'fashion'),
  ('y2k-07','Zip-front denim cargo skirt',1600,'fashion'),
  ('y2k-08','Pink butterfly crop tee',2100,'fashion'),
  ('y2k-09','Velour tracksuit',900,'fashion'),
  ('y2k-10','Floral baby tee',1400,'fashion'),
  ('kawaii-01','Sailor-frill cardigan',1200,'fashion'),
  ('kawaii-02','Pastel Lolita set',1800,'fashion'),
  ('kawaii-03','Sakura pink cardigan',2400,'fashion'),
  ('kawaii-04','Pastel cutecore set',2200,'fashion'),
  ('kawaii-05','Pink ribbon outfit',1500,'fashion'),
  ('kawaii-06','Cable-knit cardigan set',1950,'fashion'),
  ('kawaii-07','Pastel sailor three-piece set',1600,'fashion'),
  ('kawaii-08','Star-embroidered cardigan set',2100,'fashion'),
  ('kawaii-09','Vintage pastel outfit',900,'fashion'),
  ('kawaii-10','Spring pastel outfit',1400,'fashion'),
  ('goth-01','Velvet mini dress',1200,'fashion'),
  ('goth-02','Corset and skirt set',1800,'fashion'),
  ('goth-03','Lace top and velvet skirt',2400,'fashion'),
  ('goth-04','Contrast ruffle blouse',2200,'fashion'),
  ('goth-05','Velvet corset ensemble',1500,'fashion'),
  ('goth-06','Fluted mesh top',1950,'fashion'),
  ('goth-07','Cross choker and lace set',1600,'fashion'),
  ('goth-08','Thorn mesh tie-front top',2100,'fashion'),
  ('goth-09','Velvet lace skirt',900,'fashion'),
  ('goth-10','Romantic mesh lace top',1400,'fashion'),
  ('cottagecore-01','Pastoral knitwear',1200,'fashion'),
  ('cottagecore-02','Country picnic ensemble',1800,'fashion'),
  ('cottagecore-03','Floral pinafore set',2400,'fashion'),
  ('cottagecore-04','Dollhouse knit cardigan',2200,'fashion'),
  ('cottagecore-05','Summer meadow ensemble',1500,'fashion'),
  ('cottagecore-06','Boho spring ensemble',1950,'fashion'),
  ('cottagecore-07','Vintage garden set',1600,'fashion'),
  ('cottagecore-08','Patchwork floral halter dress',2100,'fashion'),
  ('cottagecore-09','Garden lace ribbon dress',900,'fashion'),
  ('cottagecore-10','Honey Forest embroidered dress',1400,'fashion'),
  ('decora-01','Harajuku rainbow street set',1200,'fashion'),
  ('decora-02','Neo Decora layered set',1800,'fashion'),
  ('decora-03','Harajuku printed streetwear set',2400,'fashion'),
  ('decora-04','Bright clip-layered street outfit',2200,'fashion'),
  ('decora-05','Decora streetwear ensemble',1500,'fashion'),
  ('decora-06','Rainbow Decora fashion set',1950,'fashion'),
  ('decora-07','Capsule Monster streetwear set',1600,'fashion'),
  ('decora-08','Decora outfit set',2100,'fashion'),
  ('decora-09','Rainbow knee-high socks',900,'fashion'),
  ('decora-10','Rainbow Galaxy tee',1400,'fashion'),
  ('berries','Basket of strawberries',650,'grocery'),
  ('apples','Pink Lady apples',450,'grocery'),
  ('bananas','Bananas',300,'grocery'),
  ('oranges','Oranges',475,'grocery'),
  ('grapes','Red grapes',550,'grocery'),
  ('pineapple','Pineapple',625,'grocery'),
  ('tomatoes','Tomatoes',425,'grocery'),
  ('carrots','Carrots',300,'grocery'),
  ('potatoes','Potatoes',450,'grocery'),
  ('lettuce','Romaine lettuce',375,'grocery'),
  ('broccoli','Broccoli',425,'grocery'),
  ('cucumbers','Cucumbers',325,'grocery'),
  ('bread','Little sourdough loaf',500,'grocery'),
  ('croissants','Butter croissants',575,'grocery'),
  ('milk','Bottle of oat milk',425,'grocery'),
  ('eggs','Carton of eggs',575,'grocery'),
  ('yogurt','Plain yogurt',450,'grocery'),
  ('butter','Butter',525,'grocery'),
  ('cheese','Cheddar cheese',625,'grocery'),
  ('jam','Jar of raspberry jam',725,'grocery'),
  ('rice','Long-grain rice',450,'grocery'),
  ('pasta','Penne pasta',375,'grocery'),
  ('beans','Canned black beans',325,'grocery'),
  ('flour','All-purpose flour',425,'grocery'),
  ('cereal','Corn flakes',575,'grocery'),
  ('orange-juice','Orange juice',475,'grocery'),
  ('tea','Chamomile tea',500,'grocery'),
  ('sparkling-water','Sparkling water',250,'grocery'),
  ('crisps','Potato crisps',300,'grocery'),
  ('chocolate','Milk chocolate bar',350,'grocery'),
  ('ice-cream','Vanilla ice cream',650,'grocery'),
  ('frozen-peas','Frozen garden peas',425,'grocery'),
  ('chicken','Chicken breast',850,'grocery'),
  ('salmon','Salmon fillets',1000,'grocery'),
  ('soap','Hand soap',400,'grocery'),
  ('towels','Paper towels',550,'grocery'),
  ('dish-soap','Dish soap',450,'grocery'),
  ('cat-food','Cat food',475,'grocery'),
  ('dog-treats','Dog treats',425,'grocery')
on conflict (code) do update set name=excluded.name,cents=excluded.cents,department=excluded.department;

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
  department text;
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
    select c.cents,c.name,c.department into cost,item,department
      from public.woodland_shop_catalog c where c.code=p_item;
    if not found then raise exception 'That item is unavailable.'; end if;
    if department='fashion' then
      insert into public.woodland_owned_clothes(user_id,name,product_code)
        values(me,item,p_item) on conflict (user_id,product_code) do nothing;
      if not found then raise exception 'This piece is already in your wardrobe.'; end if;
    end if;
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
      values(me,case when department='fashion' then 'Thimble & Bow · ' else 'Clover Corner · ' end || item || case when p_action='buy_cash' then ' (cash)' else ' (card)' end,-cost);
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
