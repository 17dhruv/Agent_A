create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

create table if not exists services (
  id text primary key,
  name text not null,
  category text not null,
  description text,
  price_from integer not null,
  duration_minutes integer not null,
  skills text[] not null default '{}',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists staff (
  id text primary key,
  name text not null,
  role text not null,
  skills text[] not null default '{}',
  off_days integer[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists staff_availability (
  id uuid primary key default gen_random_uuid(),
  staff_id text not null references staff(id) on delete cascade,
  weekday integer not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  created_at timestamptz not null default now()
);

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text,
  phone text not null unique,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete set null,
  customer_phone text not null,
  service_id text references services(id) on delete set null,
  service_name text not null,
  staff_id text references staff(id) on delete set null,
  staff_name text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists bookings_staff_time_idx on bookings(staff_id, starts_at, ends_at) where status = 'confirmed';
create index if not exists bookings_customer_phone_idx on bookings(customer_phone);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'bookings_no_staff_overlap'
  ) then
    alter table bookings
      add constraint bookings_no_staff_overlap
      exclude using gist (
        staff_id with =,
        tstzrange(starts_at, ends_at, '[)') with &&
      )
      where (status = 'confirmed');
  end if;
end $$;

create table if not exists assistant_conversations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete set null,
  customer_phone text not null,
  channel text not null default 'website',
  state text not null default 'idle',
  draft_data jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(customer_phone, channel)
);

create table if not exists assistant_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references assistant_conversations(id) on delete cascade,
  role text not null check (role in ('customer', 'assistant', 'system')),
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists handoff_requests (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references assistant_conversations(id) on delete set null,
  customer_phone text not null,
  customer_name text,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  created_at timestamptz not null default now()
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  service text not null,
  rating integer not null default 5 check (rating between 1 and 5),
  quote text not null,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists owner_access (
  id uuid primary key default gen_random_uuid(),
  phone text,
  email text,
  role text not null default 'owner' check (role in ('owner', 'admin', 'staff')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists salon_info (
  key text primary key,
  value text not null,
  category text not null default 'general',
  updated_at timestamptz not null default now()
);

alter table services enable row level security;
alter table staff enable row level security;
alter table staff_availability enable row level security;
alter table customers enable row level security;
alter table bookings enable row level security;
alter table assistant_conversations enable row level security;
alter table assistant_messages enable row level security;
alter table handoff_requests enable row level security;
alter table reviews enable row level security;
alter table owner_access enable row level security;
alter table salon_info enable row level security;

drop policy if exists "public can read active services" on services;
drop policy if exists "public can read active staff" on staff;
drop policy if exists "public can read featured reviews" on reviews;
drop policy if exists "public can read salon info" on salon_info;

create policy "public can read active services" on services for select using (active = true);
create policy "public can read active staff" on staff for select using (active = true);
create policy "public can read featured reviews" on reviews for select using (featured = true);
create policy "public can read salon info" on salon_info for select using (true);

insert into services (id, name, category, description, price_from, duration_minutes, skills, sort_order) values
  ('haircut', 'Haircut', 'Hair', 'Precision cut, wash, finish, and styling guidance.', 799, 45, array['hair'], 1),
  ('beard', 'Beard Styling', 'Grooming', 'Clean beard shaping and polished finishing.', 399, 30, array['beard'], 2),
  ('hairspa', 'Hair Spa', 'Hair', 'Repair-focused ritual for dry, frizzy, dull, or damaged texture.', 1499, 90, array['hair','spa'], 3),
  ('facial', 'Premium Facial', 'Skin', 'Consultation-led skin care for glow, texture, and hydration.', 1999, 75, array['skin'], 4),
  ('color', 'Hair Color', 'Hair', 'Color consultation and professional color service.', 2499, 120, array['hair','color'], 5),
  ('bridal', 'Bridal Makeup Consultation', 'Makeup', 'Trial-led bridal and occasion-ready look planning.', 4999, 120, array['makeup'], 6)
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  description = excluded.description,
  price_from = excluded.price_from,
  duration_minutes = excluded.duration_minutes,
  skills = excluded.skills,
  sort_order = excluded.sort_order,
  active = true;

insert into staff (id, name, role, skills, off_days) values
  ('rahul', 'Rahul', 'Senior Hair Stylist', array['hair','beard','color'], array[1]),
  ('priya', 'Priya', 'Skin & Spa Specialist', array['skin','spa','hair'], array[2]),
  ('neha', 'Neha', 'Makeup Artist', array['makeup','skin'], array[3])
on conflict (id) do update set
  name = excluded.name,
  role = excluded.role,
  skills = excluded.skills,
  off_days = excluded.off_days,
  active = true;

insert into salon_info (key, value, category) values
  ('name', 'Luxe Studio', 'general'),
  ('address', 'Rewari, Haryana', 'contact'),
  ('phone', '+91 98123 40987', 'contact'),
  ('email', 'care@luxestudiorewari.example', 'contact'),
  ('open_hour', '10', 'hours'),
  ('close_hour', '20', 'hours'),
  ('slot_step_minutes', '30', 'booking'),
  ('policies', 'Appointments are confirmed after slot selection. Please arrive 10 minutes early. For reschedules, contact the salon before the appointment time.', 'policy'),
  ('offers', 'Ask the salon team about current hair spa and bridal consultation packages.', 'offers')
on conflict (key) do update set value = excluded.value, category = excluded.category, updated_at = now();

insert into reviews (customer_name, service, rating, quote, featured) values
  ('Aarav M.', 'Haircut', 5, 'The haircut felt tailored, not rushed. The finish stayed clean even the next day.', true),
  ('Naina S.', 'Hair spa', 5, 'Hair spa consultation was clear and the result felt premium from start to finish.', true),
  ('Ritika V.', 'Bridal', 5, 'The bridal trial helped me understand the full look before the event week.', true),
  ('Mehak A.', 'Color', 5, 'They understood my color concern before suggesting anything. Very premium.', true);

insert into owner_access (phone, email, role, active) values
  ('+919876543210', null, 'owner', true)
on conflict do nothing;
