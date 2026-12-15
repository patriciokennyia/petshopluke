-- 0013: Grants explícitos de esquema, tablas, secuencias y funciones.
-- Motivo: en Supabase local las "default privileges" otorgan acceso a
-- anon/authenticated/service_role, pero al aplicar las migraciones por
-- `db push` en un proyecto cloud esos grants no se aplicaron, provocando
-- "permission denied for table ...". RLS sigue siendo la capa que controla
-- el acceso fila por fila; estos grants solo habilitan el acceso a nivel tabla.

grant usage on schema public to anon, authenticated, service_role;

-- Catálogo público (lectura para visitantes). RLS filtra filas.
grant select on public.categories, public.brands, public.products to anon, authenticated;

-- service_role: acceso total (bypassa RLS por diseño; usado por el servidor).
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant all on all functions in schema public to service_role;

-- authenticated (staff/admin): operaciones que luego RLS restringe por rol.
grant select, insert, update, delete on
  public.profiles,
  public.categories,
  public.brands,
  public.products,
  public.suppliers,
  public.supplier_products,
  public.customers,
  public.orders,
  public.order_items,
  public.order_status_history,
  public.internal_notes
  to authenticated;

grant usage, select on all sequences in schema public to authenticated;

-- RPC de seguimiento (pública) y de creación de pedido (solo servidor).
grant execute on function public.get_order_by_number(text, text) to anon, authenticated;
grant execute on function public.create_order(jsonb) to service_role;
