-- =====================================================================
-- SUNOVOX – Music Learning Platform
-- Supabase Free Tier PostgreSQL Schema + Row Level Security (RLS)
-- Paste this into Supabase SQL Editor to bootstrap your backend.
-- =====================================================================

-- 1. Profiles (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text unique not null,
  phone text,
  role text not null check (role in ('admin', 'teacher', 'student')),
  specialty text,
  avatar_url text,
  created_at timestamptz default now()
);

-- 2. Students CRM & Learning Quota
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  name text not null,
  email text not null,
  phone text not null,
  course text not null,
  level text not null default 'Beginner',
  plan_name text not null,
  total_classes integer not null default 36,
  completed_classes integer not null default 0,
  teacher_id uuid references public.profiles(id) on delete set null,
  fee_amount integer not null,
  next_payment_date date,
  status text not null default 'active' check (status in ('active', 'renewal_due', 'paused')),
  joined_at date default current_date,
  notes text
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
  notes text,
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

-- 6. Free Demo Requests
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
  sender_id uuid references public.profiles(id) on delete cascade not null,
  sender_role text not null check (sender_role in ('admin', 'teacher', 'student')),
  sender_name text not null,
  body text not null,
  created_at timestamptz default now()
);

-- Enable Realtime on messages and classes
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.classes;

-- Basic RLS (enable and customize per academy policy)
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.batches enable row level security;
alter table public.classes enable row level security;
alter table public.payments enable row level security;
alter table public.demo_requests enable row level security;
alter table public.messages enable row level security;

-- Example: Allow authenticated users to read their own profile
create policy "Users view own profile" on public.profiles
  for select using (auth.uid() = id);

-- Public can submit a Free Demo lead
create policy "Anyone can book a free demo" on public.demo_requests
  for insert with check (true);
