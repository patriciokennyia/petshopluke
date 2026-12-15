-- 0006: Pedidos e ítems (con snapshot histórico) + numeración PL-000001
-- PetShop Luke — Fase 2

create sequence if not exists public.order_number_seq start with 1 increment by 1;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid not null references public.customers (id) on delete restrict,
  status public.order_status not null default 'pending',
  subtotal numeric(12, 2),
  total numeric(12, 2),
  currency text not null default 'ARS',
  payment_method public.payment_method,
  delivery_method public.delivery_method,
  delivery_address text,
  delivery_zone text,
  delivery_notes text,
  customer_notes text,
  whatsapp_sent_at timestamptz,
  confirmed_at timestamptz,
  delivered_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_customer on public.orders (customer_id);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_created on public.orders (created_at desc);
create index if not exists idx_orders_zone on public.orders (delivery_zone);

-- Número de pedido atómico: PL-000001
create or replace function public.set_order_number()
returns trigger
language plpgsql
as $$
begin
  if new.order_number is null or new.order_number = '' then
    new.order_number := 'PL-' || lpad(nextval('public.order_number_seq')::text, 6, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists trg_orders_set_number on public.orders;
create trigger trg_orders_set_number
before insert on public.orders
for each row execute function public.set_order_number();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
before update on public.orders
for each row execute function public.touch_updated_at();

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  supplier_id uuid references public.suppliers (id) on delete set null,
  product_name_snapshot text not null,
  brand_name_snapshot text,
  presentation_snapshot text,
  sku_snapshot text,
  image_url_snapshot text,
  quantity integer not null check (quantity > 0),
  unit_cost numeric(12, 2),
  unit_price numeric(12, 2),
  line_total numeric(12, 2),
  price_confirmed boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_order_items_order on public.order_items (order_id);
create index if not exists idx_order_items_product on public.order_items (product_id);
create index if not exists idx_order_items_supplier on public.order_items (supplier_id);

create or replace function public.recalc_line_total()
returns trigger
language plpgsql
as $$
begin
  if new.unit_price is not null then
    new.line_total := new.unit_price * new.quantity;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_order_items_line_total on public.order_items;
create trigger trg_order_items_line_total
before insert or update on public.order_items
for each row execute function public.recalc_line_total();

drop trigger if exists trg_order_items_updated_at on public.order_items;
create trigger trg_order_items_updated_at
before update on public.order_items
for each row execute function public.touch_updated_at();
