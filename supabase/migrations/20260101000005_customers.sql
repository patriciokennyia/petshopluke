-- 0005: Clientes (sin cuenta, identificados por teléfono normalizado)
-- PetShop Luke — Fase 2

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  phone_normalized text not null unique,
  phone_raw text,
  full_name text not null,
  email text,
  whatsapp_opt_in boolean not null default true,
  default_address text,
  first_order_at timestamptz,
  last_order_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_customers_last_order on public.customers (last_order_at desc);
create index if not exists idx_customers_name on public.customers (lower(full_name));

drop trigger if exists trg_customers_updated_at on public.customers;
create trigger trg_customers_updated_at
before update on public.customers
for each row execute function public.touch_updated_at();
