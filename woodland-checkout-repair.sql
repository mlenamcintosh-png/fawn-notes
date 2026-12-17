-- Paste this entire file into the Fawn Notes project's Supabase SQL Editor.
-- Restores checkout dependencies while keeping existing wallet, catalog, and receipt rows.
begin;

do $$
begin
  if pg_catalog.to_regclass('public.fawn_residents') is null then
    raise exception 'Missing public.fawn_residents. Apply Resident setup first.';
  end if;
  if pg_catalog.to_regclass('public.woodland_wallets') is null
     or pg_catalog.to_regprocedure('public.woodland_init_wallet(uuid)') is null then
    raise exception 'Missing Woodland wallet setup. Apply woodland-wallet.sql first.';
  end if;
end;
$$;

alter table public.woodland_wallets
  add column if not exists cash_cents bigint not null default 0 check (cash_cents >= 0);

create table if not exists public.fawn_owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users(id) on delete cascade
);
alter table public.fawn_owner enable row level security;
revoke all on public.fawn_owner from public, anon, authenticated;

create table if not exists public.woodland_wallet_activity (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.woodland_wallets(user_id) on delete cascade,
  label text not null,
  cents bigint not null,
  created_at timestamptz not null default now()
);
create index if not exists woodland_activity_owner_date
  on public.woodland_wallet_activity(user_id, created_at desc);
alter table public.woodland_wallet_activity enable row level security;
revoke all on public.woodland_wallet_activity from public, anon, authenticated;

create table if not exists public.woodland_shop_catalog (
  code text primary key,
  name text not null,
  cents integer not null check (cents between 1 and 100000),
  department text not null check (department in ('grocery','fashion'))
);
alter table public.woodland_shop_catalog enable row level security;
revoke all on public.woodland_shop_catalog from public, anon, authenticated;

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
on conflict (code) do nothing;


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
