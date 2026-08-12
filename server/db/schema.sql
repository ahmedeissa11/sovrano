-- ============================================================================
-- SOVRANO — PostgreSQL schema for Supabase
-- Run this in the Supabase SQL Editor (or via `npm run db:migrate`). Idempotent.
-- ============================================================================

-- Required for gen_random_uuid()
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- PRODUCTS
-- Two primary categories only: Watches, Accessories.
-- Accessories carry a subcategory (Bracelets / Chains / Rings); Watches never do.
-- `material` and `details` extend the spec to preserve existing product data.
-- ----------------------------------------------------------------------------
create table if not exists products (
  id          text primary key,
  name        text not null,
  description text not null,
  price       numeric(10,2) not null check (price > 0),
  category    text not null check (category in ('Watches', 'Accessories')),
  subcategory text check (subcategory in ('Bracelets', 'Chains', 'Rings')),
  stock       integer not null default 0 check (stock >= 0),
  featured    boolean not null default false,
  material    text,
  details     jsonb,                                  -- JSON array of strings
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  -- A product's subcategory must match its category.
  constraint products_category_subcategory check (
    (category = 'Watches'     and subcategory is null)
    or
    (category = 'Accessories' and subcategory in ('Bracelets', 'Chains', 'Rings'))
  )
);

create index if not exists idx_products_category    on products (category);
create index if not exists idx_products_subcategory on products (subcategory);
create index if not exists idx_products_featured    on products (featured);

-- ----------------------------------------------------------------------------
-- PRODUCT_IMAGES  (1 product → many images, ordered; index 0 is primary)
-- ----------------------------------------------------------------------------
create table if not exists product_images (
  id            uuid primary key default gen_random_uuid(),
  product_id    text not null references products (id) on delete cascade,
  image_url     text not null,
  display_order integer not null default 0,
  created_at    timestamptz not null default now()
);

create index if not exists idx_product_images_product_id on product_images (product_id);

-- ----------------------------------------------------------------------------
-- CUSTOMERS  (guest customers only — no accounts in this phase)
-- ----------------------------------------------------------------------------
create table if not exists customers (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  phone      text not null,
  email      text not null,
  address    text not null,
  city       text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One customer per email (stored lowercased). Idempotent upserts rely on this.
create unique index if not exists idx_customers_email on customers (email);

-- ----------------------------------------------------------------------------
-- ORDERS
-- payment_method / payment_status are prepared for a future payment phase.
-- ----------------------------------------------------------------------------
create table if not exists orders (
  id             uuid primary key default gen_random_uuid(),
  customer_id    uuid not null references customers (id) on delete restrict,
  total          numeric(12,2) not null check (total >= 0),
  status         text not null default 'pending'
                   check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  payment_method text check (payment_method is null or payment_method in ('COD', 'INSTAPAY')),
  payment_status text not null default 'UNPAID'
                   check (payment_status in ('UNPAID','AWAITING_VERIFICATION','PAID','FAILED')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists idx_orders_customer_id on orders (customer_id);
create index if not exists idx_orders_status      on orders (status);
create index if not exists idx_orders_created_at  on orders (created_at);

-- ----------------------------------------------------------------------------
-- ORDER_ITEMS
-- `price` and `name` are SNAPSHOTS at purchase time (historical integrity).
-- product_id uses ON DELETE RESTRICT: a product referenced by an order cannot
-- be deleted, so historical order data can never be corrupted.
-- ----------------------------------------------------------------------------
create table if not exists order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references orders (id) on delete cascade,
  product_id text not null references products (id) on delete restrict,
  name       text not null,
  quantity   integer not null check (quantity > 0),
  price      numeric(12,2) not null check (price >= 0),    -- unit price snapshot
  created_at timestamptz not null default now()
);

create index if not exists idx_order_items_order_id   on order_items (order_id);
create index if not exists idx_order_items_product_id on order_items (product_id);

-- ----------------------------------------------------------------------------
-- updated_at auto-maintenance trigger
-- ----------------------------------------------------------------------------
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated_at on products;
create trigger trg_products_updated_at before update on products
  for each row execute function set_updated_at();

drop trigger if exists trg_customers_updated_at on customers;
create trigger trg_customers_updated_at before update on customers
  for each row execute function set_updated_at();

drop trigger if exists trg_orders_updated_at on orders;
create trigger trg_orders_updated_at before update on orders
  for each row execute function set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY
-- The Express backend uses the SERVICE ROLE key, which BYPASSES RLS.
-- These policies protect the database if the anon/public key were ever used
-- directly from a browser (which it never should be).
--   - Catalogue (products, product_images): public read, NO writes for anon.
--   - customers / orders / order_items: fully denied for anon (service role only).
-- ============================================================================
alter table products       enable row level security;
alter table product_images enable row level security;
alter table customers      enable row level security;
alter table orders         enable row level security;
alter table order_items    enable row level security;

-- Public read-only access to the catalogue.
drop policy if exists "products_public_read"        on products;
create policy "products_public_read"        on products        for select using (true);

drop policy if exists "product_images_public_read" on product_images;
create policy "product_images_public_read" on product_images    for select using (true);

-- NOTE: no INSERT/UPDATE/DELETE policies are created for any table.
-- With RLS enabled and no write policies, all writes by anon/authenticated keys
-- are denied. Only the service role (server) can mutate data.

-- ----------------------------------------------------------------------------
-- create_order(p_customer_id, p_total, p_items)  — atomic order + items insert.
-- Used by the order repository so an order and its items are written together.
-- ----------------------------------------------------------------------------
create or replace function create_order(
  p_customer_id    uuid,
  p_total          numeric,
  p_items          jsonb default '[]'::jsonb,
  p_status         text default 'pending',
  p_payment_status text default 'UNPAID'
) returns uuid as $$
declare
  v_order_id uuid;
  v_item     jsonb;
begin
  insert into orders (customer_id, total, status, payment_status)
  values (p_customer_id, p_total, p_status, p_payment_status)
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    insert into order_items (order_id, product_id, name, quantity, price)
    values (
      v_order_id,
      v_item ->> 'product_id',
      v_item ->> 'name',
      (v_item ->> 'quantity')::integer,
      (v_item ->> 'price')::numeric
    );
  end loop;

  return v_order_id;
end;
$$ language plpgsql;
