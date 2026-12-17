create or replace function public.petal_collect_parcel(p_tracking_code text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  parcel public.petal_resident_parcels%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Sign in to collect your parcel.';
  end if;

  select p.* into parcel
  from public.petal_resident_parcels p
  where p.tracking_code = p_tracking_code and p.recipient_id = auth.uid()
  for update;

  if not found then
    raise exception 'Quill could not find a parcel addressed to you with that code.';
  end if;
  if parcel.stages[parcel.current_stage + 1] = 'Collected from Quill at Petal Post' then
    return;
  end if;
  if parcel.current_stage <> cardinality(parcel.stages) - 1
      or coalesce(parcel.stages[parcel.current_stage + 1], '') not like 'Waiting for % at Petal Post'
      or cardinality(parcel.stages) >= 12 then
    raise exception 'This parcel is not ready for pickup.';
  end if;

  update public.petal_resident_parcels
  set stages = array_append(parcel.stages, 'Collected from Quill at Petal Post'),
      current_stage = parcel.current_stage + 1
  where tracking_code = parcel.tracking_code and recipient_id = parcel.recipient_id;
end;
$$;

revoke all on function public.petal_collect_parcel(text) from public, anon, authenticated;
grant execute on function public.petal_collect_parcel(text) to authenticated;

notify pgrst, 'reload schema';
