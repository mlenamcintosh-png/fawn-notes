-- Apply in the Fawn Notes Supabase SQL editor before wiring the new RPCs into the UI.
begin;

create or replace function public.woodland_atm_card(
  p_action text, p_amount integer, p_card text, p_method text, p_pin text default null
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  resident_id uuid := auth.uid();
  wallet public.woodland_wallets%rowtype;
begin
  if resident_id is null then raise exception 'Sign in to use the ATM.'; end if;
  if p_action is null or p_action not in ('atm_balance', 'deposit', 'withdraw')
     or p_method is null or p_method not in ('tap', 'insert') then
    raise exception 'Choose a valid ATM service.';
  end if;

  select * into wallet from public.woodland_wallets where user_id = resident_id for update;
  if not found or upper(pg_catalog.regexp_replace(coalesce(p_card,''),'[[:space:]-]','','g'))
     is distinct from upper(pg_catalog.replace(wallet.card_number,'-','')) then
    raise exception 'Use the Woodland card assigned to your account.';
  end if;
  if p_method = 'insert' and p_pin is distinct from wallet.card_pin then
    raise exception 'Incorrect Woodland PIN.';
  end if;

  return public.woodland_counter(p_action, '', p_amount, wallet.card_number, wallet.card_pin);
end;
$$;

create or replace function public.woodland_grocery_card(
  p_request uuid, p_codes text[], p_method text, p_pin text default null
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  resident_id uuid := auth.uid();
  wallet public.woodland_wallets%rowtype;
begin
  if resident_id is null then raise exception 'Sign in to use your Woodland card.'; end if;
  if p_method is null or p_method not in ('tap', 'insert') then
    raise exception 'Choose tap or insert.';
  end if;

  select * into wallet from public.woodland_wallets where user_id = resident_id for update;
  if not found then raise exception 'Open your Woodland wallet first.'; end if;
  if p_method = 'insert' and p_pin is distinct from wallet.card_pin then
    raise exception 'Incorrect Woodland PIN.';
  end if;

  return public.woodland_grocery_checkout(p_request, p_codes, 'buy_card', 0);
end;
$$;

revoke all on function public.woodland_atm_card(text,integer,text,text,text) from public, anon, authenticated;
revoke all on function public.woodland_grocery_card(uuid,text[],text,text) from public, anon, authenticated;
grant execute on function public.woodland_atm_card(text,integer,text,text,text) to authenticated;
grant execute on function public.woodland_grocery_card(uuid,text[],text,text) to authenticated;

commit;
