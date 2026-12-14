-- Nywele & Ngozi — Supabase PostgreSQL Schema & Row Level Security

-- 1. Beauty Providers (Students / Campus Studios)
create table if not exists public.providers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null,
  handle text not null unique,
  primary_category text not null check (primary_category in ('Braids', 'Nails', 'Makeup', 'Skincare')),
  campus text not null,
  hostel_proximity text not null,
  bio text not null default '',
  mpesa_till text not null,
  cover_image text,
  gallery_images text[] not null default '{}',
  verified_student boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Provider Services & Price List
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete cascade,
  name text not null,
  category text not null check (category in ('Braids', 'Nails', 'Makeup', 'Skincare')),
  duration text not null,
  price_ksh integer not null check (price_ksh > 0),
  deposit_ksh integer not null check (deposit_ksh >= 0 and deposit_ksh <= price_ksh),
  description text not null default ''
);

-- 3. Available Time Slots
create table if not exists public.time_slots (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete cascade,
  day_label text not null,
  time_label text not null,
  available boolean not null default true
);

-- 4. Student Bookings & M-Pesa Deposits
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  provider_id uuid not null references public.providers(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete restrict,
  slot_id uuid references public.time_slots(id) on delete set null,
  total_ksh integer not null,
  deposit_paid_ksh integer not null,
  balance_due_ksh integer not null,
  mpesa_ref text not null,
  mpesa_phone text not null,
  status text not null default 'Confirmed' check (status in ('Confirmed', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now()
);

-- 5. Verified Student Reviews
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid unique references public.bookings(id) on delete cascade,
  provider_id uuid not null references public.providers(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  campus_tag text not null,
  rating integer not null check (rating between 1 and 5),
  service_name text not null,
  comment text not null,
  provider_reply text,
  created_at timestamptz not null default now()
);

-- 6. Glow Budget: Monthly Expenses & Look Savings Goals
create table if not exists public.budget_expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('Braids', 'Nails', 'Makeup', 'Skincare')),
  title text not null,
  amount_ksh integer not null check (amount_ksh > 0),
  mpesa_ref text,
  created_at timestamptz not null default now()
);

create table if not exists public.look_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null check (category in ('Braids', 'Nails', 'Makeup', 'Skincare')),
  saved_ksh integer not null default 0 check (saved_ksh >= 0),
  target_ksh integer not null check (target_ksh > 0),
  target_date_label text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.providers enable row level security;
alter table public.services enable row level security;
alter table public.time_slots enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;
alter table public.budget_expenses enable row level security;
alter table public.look_goals enable row level security;

-- Public read access for campus directory
create policy "Public read providers" on public.providers for select using (true);
create policy "Public read services" on public.services for select using (true);
create policy "Public read slots" on public.time_slots for select using (true);
create policy "Public read reviews" on public.reviews for select using (true);

-- Provider studio write access
create policy "Owners manage their studio" on public.providers
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "Owners manage their services" on public.services
  for all using (
    exists (select 1 from public.providers p where p.id = provider_id and p.owner_id = auth.uid())
  );

create policy "Owners manage their slots" on public.time_slots
  for all using (
    exists (select 1 from public.providers p where p.id = provider_id and p.owner_id = auth.uid())
  );

-- Student bookings & Glow Budget access
create policy "Students manage own bookings" on public.bookings
  for all using (auth.uid() = student_id) with check (auth.uid() = student_id);

create policy "Providers view studio bookings" on public.bookings
  for select using (
    exists (select 1 from public.providers p where p.id = provider_id and p.owner_id = auth.uid())
  );

create policy "Students post own reviews" on public.reviews
  for insert with check (auth.uid() = author_id);

create policy "Users manage own expenses" on public.budget_expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own look goals" on public.look_goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
