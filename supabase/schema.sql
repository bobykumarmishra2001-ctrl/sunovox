-- =====================================================================
-- SUNOVOX – Music Learning Platform
-- Supabase Free Tier PostgreSQL Schema + Realtime + RLS
-- Paste and Run this inside Supabase Dashboard → SQL Editor
-- =====================================================================

-- 1. Profiles (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text unique not null,
  phone text,
  role text not null default 'student' check (role in ('admin', 'teacher', 'student')),
  specialty text,
  avatar_url text,
  created_at timestamptz default now()
);

-- Automatically create a profile row when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'student')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Students CRM & Learning Quota
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  name text not null,
  email text not null,
  phone text not null,
  course text not null,
  level text not null default 'Beginner',
  plan_name text not null default 'Pro Mastery (36 Classes)',
  total_classes integer not null default 36,
  completed_classes integer not null default 0,
  teacher_id uuid references public.profiles(id) on delete set null,
  fee_amount integer not null default 8500,
  next_payment_date date,
  status text not null default 'active' check (status in ('active', 'renewal_due', 'paused')),
  city text default 'Mumbai',
  streak_days integer not null default 1,
  joined_at date default current_date,
  notes text default ''
);

-- 3. Group Classes / Batches
create table if not exists public.batches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  course text not null,
  teacher_id uuid references public.profiles(id) on delete set null,
  schedule_text text not null,
  meet_link text not null,
  max_students integer not null default 12,
  description text default '',
  created_at timestamptz default now()
);

create table if not exists public.batch_students (
  batch_id uuid references public.batches(id) on delete cascade,
  student_id uuid references public.students(id) on delete cascade,
  primary key (batch_id, student_id)
);

-- 4. Scheduled Classes (1:1 & Group, powered by Google Meet links)
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null check (type in ('1-on-1', 'group')),
  student_id uuid references public.students(id) on delete cascade,
  batch_id uuid references public.batches(id) on delete cascade,
  teacher_id uuid references public.profiles(id) on delete set null,
  scheduled_at timestamptz not null,
  duration_mins integer not null default 45,
  meet_link text not null,
  status text not null default 'upcoming' check (status in ('upcoming', 'live', 'completed', 'cancelled')),
  notes text default '',
  created_at timestamptz default now()
);

-- 5. Manual Payment Ledger
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete cascade not null,
  amount integer not null,
  method text not null check (method in ('UPI', 'Bank Transfer', 'Cash', 'Card')),
  reference_no text,
  paid_on date not null default current_date,
  plan_cycle text,
  status text not null default 'paid' check (status in ('paid', 'pending')),
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

-- 6. Free Demo Requests (Public lead form)
create table if not exists public.demo_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  instrument text not null,
  preferred_slot text,
  assigned_teacher_id uuid references public.profiles(id) on delete set null,
  status text not null default 'new' check (status in ('new', 'scheduled', 'converted', 'closed')),
  created_at timestamptz default now()
);

-- 7. Realtime Teacher <-> Student Chat
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  thread_id text not null,
  sender_id uuid references public.profiles(id) on delete cascade,
  sender_role text not null check (sender_role in ('admin', 'teacher', 'student')),
  sender_name text not null,
  body text not null,
  created_at timestamptz default now()
);

-- Enable Realtime (safe to re-run)
do $$
begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.classes;
exception when duplicate_object then null;
end $$;

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.batches enable row level security;
alter table public.batch_students enable row level security;
alter table public.classes enable row level security;
alter table public.payments enable row level security;
alter table public.demo_requests enable row level security;
alter table public.messages enable row level security;

-- Helper function to read current user's role safely
create or replace function public.current_user_role()
returns text
language sql
stable
security definer set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Profiles policies
drop policy if exists "Authenticated read profiles" on public.profiles;
create policy "Authenticated read profiles" on public.profiles
  for select using (auth.role() = 'authenticated');

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);

-- Students policies
drop policy if exists "Staff read all students" on public.students;
create policy "Staff read all students" on public.students
  for select using (
    public.current_user_role() in ('admin', 'teacher')
    or profile_id = auth.uid()
    or lower(email) = lower(auth.jwt()->>'email')
  );

drop policy if exists "Admin manage students" on public.students;
create policy "Admin manage students" on public.students
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

drop policy if exists "Teacher update student progress" on public.students;
create policy "Teacher update student progress" on public.students
  for update using (public.current_user_role() = 'teacher');

-- Batches policies
drop policy if exists "Authenticated read batches" on public.batches;
create policy "Authenticated read batches" on public.batches
  for select using (auth.role() = 'authenticated');

drop policy if exists "Admin manage batches" on public.batches;
create policy "Admin manage batches" on public.batches
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

drop policy if exists "Authenticated read batch_students" on public.batch_students;
create policy "Authenticated read batch_students" on public.batch_students
  for select using (auth.role() = 'authenticated');

drop policy if exists "Admin manage batch_students" on public.batch_students;
create policy "Admin manage batch_students" on public.batch_students
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Classes policies
drop policy if exists "Authenticated read classes" on public.classes;
create policy "Authenticated read classes" on public.classes
  for select using (auth.role() = 'authenticated');

drop policy if exists "Staff manage classes" on public.classes;
create policy "Staff manage classes" on public.classes
  for all using (public.current_user_role() in ('admin', 'teacher'))
  with check (public.current_user_role() in ('admin', 'teacher'));

-- Payments policies
drop policy if exists "Staff read payments" on public.payments;
create policy "Staff read payments" on public.payments
  for select using (
    public.current_user_role() = 'admin'
    or student_id in (select id from public.students where profile_id = auth.uid() or lower(email) = lower(auth.jwt()->>'email'))
  );

drop policy if exists "Admin manage payments" on public.payments;
create policy "Admin manage payments" on public.payments
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Free Demo policies (public insert, admin read/manage)
drop policy if exists "Anyone can book a free demo" on public.demo_requests;
create policy "Anyone can book a free demo" on public.demo_requests
  for insert with check (true);

drop policy if exists "Admin manage demos" on public.demo_requests;
create policy "Admin manage demos" on public.demo_requests
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Messages policies
drop policy if exists "Authenticated read messages" on public.messages;
create policy "Authenticated read messages" on public.messages
  for select using (auth.role() = 'authenticated');

drop policy if exists "Authenticated send messages" on public.messages;
create policy "Authenticated send messages" on public.messages
  for insert with check (auth.role() = 'authenticated');
