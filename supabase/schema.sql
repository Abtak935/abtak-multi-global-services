-- ABTAK MULTI GLOBAL SERVICES — Supabase Schema Setup
-- Safe, non-destructive setup script for Supabase Dashboard -> SQL Editor.

create table if not exists public.categories (
  slug text primary key,
  name text not null,
  display_order integer not null default 99,
  visible boolean not null default true,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  slug text not null,
  category text not null,
  published boolean not null default true,
  price numeric not null default 0,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_slug on public.products (slug);

create table if not exists public.cms_state (
  key text primary key,
  published jsonb not null,
  draft jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.promotions (
  id text primary key,
  active boolean not null default true,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id text primary key,
  published boolean not null default true,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.media_assets (
  id text primary key,
  folder text not null default 'general',
  data jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  order_number text primary key,
  phone_last8 text not null default '',
  status text not null default 'Pending',
  total numeric not null default 0,
  data jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_created_at on public.orders (created_at desc);

create table if not exists public.contacts (
  id text primary key,
  status text not null default 'New',
  data jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_contacts_created_at on public.contacts (created_at desc);

create table if not exists public.activity_logs (
  id text primary key,
  at timestamptz not null default now(),
  data jsonb not null
);

create index if not exists idx_activity_logs_at on public.activity_logs (at desc);

create table if not exists public.admin_auth (
  key text primary key,
  password_hash text not null,
  password_updated_at timestamptz not null default now(),
  sessions jsonb not null default '[]'::jsonb
);

-- Enable Row Level Security on every table
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.cms_state enable row level security;
alter table public.promotions enable row level security;
alter table public.testimonials enable row level security;
alter table public.media_assets enable row level security;
alter table public.orders enable row level security;
alter table public.contacts enable row level security;
alter table public.activity_logs enable row level security;
alter table public.admin_auth enable row level security;

-- Create public read-only policies safely without replacing/removing existing objects
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'categories' and policyname = 'Public read visible categories'
  ) then
    create policy "Public read visible categories"
      on public.categories for select
      to anon, authenticated
      using (visible = true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'products' and policyname = 'Public read published products'
  ) then
    create policy "Public read published products"
      on public.products for select
      to anon, authenticated
      using (published = true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'cms_state' and policyname = 'Public read cms state'
  ) then
    create policy "Public read cms state"
      on public.cms_state for select
      to anon, authenticated
      using (key = 'site');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'promotions' and policyname = 'Public read active promotions'
  ) then
    create policy "Public read active promotions"
      on public.promotions for select
      to anon, authenticated
      using (active = true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'testimonials' and policyname = 'Public read published testimonials'
  ) then
    create policy "Public read published testimonials"
      on public.testimonials for select
      to anon, authenticated
      using (published = true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'media_assets' and policyname = 'Public read media assets'
  ) then
    create policy "Public read media assets"
      on public.media_assets for select
      to anon, authenticated
      using (true);
  end if;
end $$;

-- Scope public CMS reads to published content only (keeps draft private)
revoke select on public.cms_state from anon, authenticated;
grant select (key, published, updated_at) on public.cms_state to anon, authenticated;

-- Remove direct browser-role write privileges (all writes go through the Express server)
revoke insert, update, delete on public.categories from anon, authenticated;
revoke insert, update, delete on public.products from anon, authenticated;
revoke insert, update, delete on public.cms_state from anon, authenticated;
revoke insert, update, delete on public.promotions from anon, authenticated;
revoke insert, update, delete on public.testimonials from anon, authenticated;
revoke insert, update, delete on public.media_assets from anon, authenticated;
revoke all on public.orders from anon, authenticated;
revoke all on public.contacts from anon, authenticated;
revoke all on public.activity_logs from anon, authenticated;
revoke all on public.admin_auth from anon, authenticated;

-- Refresh PostgREST schema cache immediately
notify pgrst, 'reload schema';
