-- 0004: Proveedores y oferta por proveedor (N:M)
-- PetShop Luke — Fase 2

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_name text,
  phone text,
  whatsapp text,
  email text,
  address text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_suppliers_active on public.suppliers (is_active);

create table if not exists public.supplier_products (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  supplier_sku text,
  cost_price numeric(12, 2),
  currency text not null default 'ARS',
  availability public.availability_status,
  lead_time_days integer,
  last_checked_at timestamptz,
  is_preferred boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (supplier_id, product_id)
);

create index if not exists idx_supplier_products_product on public.supplier_products (product_id);
create index if not exists idx_supplier_products_preferred on public.supplier_products (product_id, is_preferred)
  where is_preferred;

drop trigger if exists trg_suppliers_updated_at on public.suppliers;
create trigger trg_suppliers_updated_at
before update on public.suppliers
for each row execute function public.touch_updated_at();

drop trigger if exists trg_supplier_products_updated_at on public.supplier_products;
create trigger trg_supplier_products_updated_at
before update on public.supplier_products
for each row execute function public.touch_updated_at();
