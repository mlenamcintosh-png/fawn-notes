-- In the Supabase SQL Editor, replace the email below with the email used to sign in as Fawn.
-- This makes that account Fawn and updates its existing character fields if it already has an ID.
begin;
do $$
declare
  owner_email text := 'PUT-YOUR-SIGN-IN-EMAIL-HERE';
  owner_id uuid;
begin
  select id into owner_id from auth.users where lower(email) = lower(btrim(owner_email));
  if owner_id is null then
    raise exception 'Sign in on Fawn Notes with your chosen owner email before running this query.';
  end if;
  insert into public.fawn_owner (user_id) values (owner_id)
    on conflict (singleton) do nothing;
  if not exists (select 1 from public.fawn_owner where user_id = owner_id) then
    raise exception 'A different account is already assigned to Fawn.';
  end if;
  insert into public.fawn_residents (user_id, display_name, animal, birth_day, birth_month, birth_year, sex)
    values (owner_id, 'Fawn', 'Spotted woodland deer', 12, 4, 2024, 'Female')
    on conflict (user_id) do update set display_name = excluded.display_name, animal = excluded.animal,
      birth_day = excluded.birth_day, birth_month = excluded.birth_month,
      birth_year = excluded.birth_year, sex = excluded.sex;
end;
$$;
commit;
