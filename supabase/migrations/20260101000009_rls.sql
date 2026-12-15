-- 0009: Row Level Security (RLS) y políticas
-- PetShop Luke — Fase 2
-- Principio: el rol anon NUNCA lee pedidos, clientes ni datos internos.

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;

create policy profiles_select on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy profiles_admin_insert on public.profiles
  for insert to authenticated
  with check (public.is_admin());

create policy profiles_admin_update on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy profiles_admin_delete on public.profiles
  for delete to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
alter table public.categories enable row level security;

create policy categories_public_read on public.categories
  for select to anon, authenticated
  using (is_active = true);

create policy categories_staff_read on public.categories
  for select to authenticated
  using (public.is_staff());

create policy categories_admin_insert on public.categories
  for insert to authenticated with check (public.is_admin());

create policy categories_admin_update on public.categories
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy categories_admin_delete on public.categories
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- brands
-- ---------------------------------------------------------------------------
alter table public.brands enable row level security;

create policy brands_public_read on public.brands
  for select to anon, authenticated
  using (is_active = true);

create policy brands_staff_read on public.brands
  for select to authenticated
  using (public.is_staff());

create policy brands_admin_insert on public.brands
  for insert to authenticated with check (public.is_admin());

create policy brands_admin_update on public.brands
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy brands_admin_delete on public.brands
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
alter table public.products enable row level security;

create policy products_public_read on public.products
  for select to anon, authenticated
  using (is_active = true);

create policy products_staff_read on public.products
  for select to authenticated
  using (public.is_staff());

create policy products_admin_insert on public.products
  for insert to authenticated with check (public.is_admin());

create policy products_admin_update on public.products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy products_admin_delete on public.products
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- suppliers (solo staff; escritura admin)
-- ---------------------------------------------------------------------------
alter table public.suppliers enable row level security;

create policy suppliers_staff_read on public.suppliers
  for select to authenticated using (public.is_staff());

create policy suppliers_admin_insert on public.suppliers
  for insert to authenticated with check (public.is_admin());

create policy suppliers_admin_update on public.suppliers
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy suppliers_admin_delete on public.suppliers
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- supplier_products
-- ---------------------------------------------------------------------------
alter table public.supplier_products enable row level security;

create policy supplier_products_staff_read on public.supplier_products
  for select to authenticated using (public.is_staff());

create policy supplier_products_admin_insert on public.supplier_products
  for insert to authenticated with check (public.is_admin());

create policy supplier_products_admin_update on public.supplier_products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy supplier_products_admin_delete on public.supplier_products
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- customers (solo staff; nunca anon)
-- ---------------------------------------------------------------------------
alter table public.customers enable row level security;

create policy customers_staff_read on public.customers
  for select to authenticated using (public.is_staff());

create policy customers_staff_insert on public.customers
  for insert to authenticated with check (public.is_staff());

create policy customers_staff_update on public.customers
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

create policy customers_admin_delete on public.customers
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- orders (anon denegado; staff lectura/actualización; alta solo servidor)
-- ---------------------------------------------------------------------------
alter table public.orders enable row level security;

create policy orders_staff_read on public.orders
  for select to authenticated using (public.is_staff());

create policy orders_staff_update on public.orders
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- order_items
-- ---------------------------------------------------------------------------
alter table public.order_items enable row level security;

create policy order_items_staff_read on public.order_items
  for select to authenticated using (public.is_staff());

create policy order_items_staff_update on public.order_items
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- order_status_history
-- ---------------------------------------------------------------------------
alter table public.order_status_history enable row level security;

create policy osh_staff_read on public.order_status_history
  for select to authenticated using (public.is_staff());

create policy osh_staff_insert on public.order_status_history
  for insert to authenticated with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- internal_notes
-- ---------------------------------------------------------------------------
alter table public.internal_notes enable row level security;

create policy notes_staff_read on public.internal_notes
  for select to authenticated using (public.is_staff());

create policy notes_staff_insert on public.internal_notes
  for insert to authenticated with check (public.is_staff());

create policy notes_staff_update on public.internal_notes
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

create policy notes_staff_delete on public.internal_notes
  for delete to authenticated using (public.is_staff());
