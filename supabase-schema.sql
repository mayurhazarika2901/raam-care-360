-- RAAM CARE 360 booking demo schema (Supabase / PostgreSQL)
-- Demo only: public booking access is enabled for the competition prototype.
-- Before production, add authentication, role-based access, rate limits and dealer-system integration.

create extension if not exists pgcrypto;

create table if not exists public.rc360_bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  customer_name text not null,
  phone text not null,
  vehicle text not null,
  registration text not null,
  service_type text not null check (service_type in ('Full Service','Servicing Lite')),
  service_location text not null,
  booking_date date not null,
  slot_time text not null,
  status text not null default 'Confirmed' check (status in ('Confirmed','Checked in','In progress','Completed','Cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists rc360_bookings_date_location_idx
  on public.rc360_bookings (booking_date, service_location, slot_time);

alter table public.rc360_bookings enable row level security;

-- Competition demo policies. These are intentionally permissive for a public demo.
drop policy if exists "demo read bookings" on public.rc360_bookings;
create policy "demo read bookings" on public.rc360_bookings for select to anon, authenticated using (true);
drop policy if exists "demo create bookings" on public.rc360_bookings;
create policy "demo create bookings" on public.rc360_bookings for insert to anon, authenticated with check (true);
drop policy if exists "demo update bookings" on public.rc360_bookings;
create policy "demo update bookings" on public.rc360_bookings for update to anon, authenticated using (true) with check (true);

grant select, insert, update on public.rc360_bookings to anon, authenticated;

-- Atomic booking function: serialises requests for a centre/date/time and prevents overbooking.
create or replace function public.rc360_create_booking(
  p_customer_name text,
  p_phone text,
  p_vehicle text,
  p_registration text,
  p_service_type text,
  p_service_location text,
  p_booking_date date,
  p_slot_time text
) returns public.rc360_bookings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
  v_capacity integer := 3; -- illustrative demo capacity per slot
  v_code text;
  v_row public.rc360_bookings;
begin
  if p_booking_date < current_date then
    raise exception 'Please select today or a future date.';
  end if;
  if length(trim(p_customer_name)) < 2 or length(regexp_replace(p_phone, '[^0-9]', '', 'g')) < 10 then
    raise exception 'Enter a valid customer name and 10-digit phone number.';
  end if;
  if p_service_type not in ('Full Service','Servicing Lite') then
    raise exception 'Invalid service type.';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_service_location || '|' || p_booking_date::text || '|' || p_slot_time));
  select count(*) into v_count from public.rc360_bookings
   where service_location = p_service_location and booking_date = p_booking_date
     and slot_time = p_slot_time and status <> 'Cancelled';
  if v_count >= v_capacity then
    raise exception 'This slot has just filled up. Please choose another time.';
  end if;

  v_code := 'RC360-' || upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 8));
  insert into public.rc360_bookings (booking_code, customer_name, phone, vehicle, registration,
    service_type, service_location, booking_date, slot_time)
  values (v_code, trim(p_customer_name), trim(p_phone), trim(p_vehicle), upper(trim(p_registration)),
    p_service_type, p_service_location, p_booking_date, p_slot_time)
  returning * into v_row;
  return v_row;
end;
$$;

grant execute on function public.rc360_create_booking(text,text,text,text,text,text,date,text) to anon, authenticated;

-- Live availability for the selected date and centre. Three demo bookings per slot.
create or replace function public.rc360_get_slots(p_booking_date date, p_service_location text)
returns table(slot_time text, booked integer, capacity integer, available integer)
language sql
security definer
set search_path = public
as $$
  with slots(slot_time) as (values ('09:00 AM'),('10:00 AM'),('11:00 AM'),('12:00 PM'),('02:00 PM'),('03:00 PM'),('04:00 PM')),
  counts as (
    select b.slot_time, count(*)::integer as booked
    from public.rc360_bookings b
    where b.booking_date = p_booking_date and b.service_location = p_service_location and b.status <> 'Cancelled'
    group by b.slot_time
  )
  select s.slot_time, coalesce(c.booked,0), 3, greatest(0,3-coalesce(c.booked,0))
  from slots s left join counts c on c.slot_time=s.slot_time
  order by case s.slot_time when '09:00 AM' then 1 when '10:00 AM' then 2 when '11:00 AM' then 3 when '12:00 PM' then 4 when '02:00 PM' then 5 when '03:00 PM' then 6 else 7 end;
$$;
grant execute on function public.rc360_get_slots(date,text) to anon, authenticated;

-- Enable Realtime updates for the partner portal and customer booking status.
alter publication supabase_realtime add table public.rc360_bookings;
