-- AEROX LAB E-Commerce Schema (Postgres / Supabase)
-- Run via Supabase SQL Editor or `supabase db push`

create extension if not exists "pgcrypto";

-- 1. Categories
create table if not exists public.categories (
  id text primary key,
  name text not null,
  slug text not null unique,
  description text not null default '',
  accent_color text not null default '#FF5500',
  created_at timestamptz not null default now()
);

-- 2. Products
create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name text not null,
  subtitle text not null default '',
  category_id text references public.categories(id) on delete set null,
  category_name text not null default '',
  silhouette text not null default 'runner',
  price_inr integer not null check (price_inr >= 0),
  compare_at_inr integer,
  description text not null default '',
  specs jsonb not null default '{}'::jsonb,
  materials_info text not null default '',
  default_config jsonb not null default '{}'::jsonb,
  colorways jsonb not null default '[]'::jsonb,
  sizes_stock jsonb not null default '{}'::jsonb,
  is_featured boolean not null default false,
  is_trending boolean not null default false,
  is_best_seller boolean not null default false,
  is_limited_drop boolean not null default false,
  drop_ends_at timestamptz,
  popularity integer not null default 50,
  fallback_image text,
  model_url text,
  reviews jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_featured on public.products(is_featured) where is_featured = true;

-- 3. Discount Codes
create table if not exists public.discount_codes (
  id text primary key,
  code text not null unique,
  percent_off integer not null check (percent_off > 0 and percent_off <= 90),
  min_order_inr integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Orders (No sensitive card info ever stored; only Razorpay IDs & status)
create table if not exists public.orders (
  id text primary key,
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address jsonb not null,
  items jsonb not null,
  subtotal_inr integer not null,
  discount_inr integer not null default 0,
  shipping_inr integer not null default 0,
  total_inr integer not null,
  coupon_code text,
  payment_method text not null default 'razorpay',
  payment_status text not null default 'pending',
  razorpay_order_id text,
  razorpay_payment_id text,
  order_status text not null default 'processing',
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_created on public.orders(created_at desc);

-- 5. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- Enable RLS on every public table
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.discount_codes enable row level security;
alter table public.orders enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Public read access for storefront catalog & active discounts
create policy "Public read categories"
  on public.categories for select to anon, authenticated using (true);

create policy "Public read products"
  on public.products for select to anon, authenticated using (true);

create policy "Public read active discounts"
  on public.discount_codes for select to anon, authenticated using (active = true);

-- Admin write policies using app_metadata.role (never user_metadata)
create policy "Admin manage categories"
  on public.categories for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin manage products"
  on public.products for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin manage discounts"
  on public.discount_codes for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Orders: authenticated users see own orders; admins see & update all
create policy "Users read own orders"
  on public.orders for select to authenticated
  using ((select auth.uid()) = user_id or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Authenticated users create orders"
  on public.orders for insert to authenticated, anon
  with check (payment_status in ('pending', 'awaiting_verification'));

create policy "Admin update orders"
  on public.orders for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Newsletter: anyone can subscribe
create policy "Public subscribe newsletter"
  on public.newsletter_subscribers for insert to anon, authenticated
  with check (true);

-- Storage bucket for product images & 3D .glb/.gltf assets
insert into storage.buckets (id, name, public)
values ('aerox-assets', 'aerox-assets', true)
on conflict (id) do nothing;

create policy "Public read aerox-assets"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'aerox-assets');

create policy "Admin upload aerox-assets"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'aerox-assets' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin update aerox-assets"
  on storage.objects for update to authenticated
  using (bucket_id = 'aerox-assets' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check (bucket_id = 'aerox-assets' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
