-- 0011: Fix guardado de precio por ítem y cálculo de totales al crear pedidos.
-- Antes create_order insertaba los ítems sin unit_price y no calculaba
-- subtotal/total en el pedido, dejándolos NULL. Ahora:
--   - unit_price se toma del precio de catálogo visible (default_price).
--   - subtotal/total se completan solo si TODOS los ítems tienen precio;
--     si alguno es "precio a consultar", quedan NULL para que staff cotice.
-- Misma regla que updateOrderPricingAction en el panel admin.

create or replace function public.create_order(payload jsonb)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer_id uuid;
  v_order_id uuid;
  v_number text;
  v_item jsonb;
  v_qty integer;
  v_product public.products%rowtype;
  v_brand text;
  v_unit_price numeric(12,2);
  v_price_confirmed boolean;
  v_all_priced boolean;
  v_subtotal numeric(12,2);
begin
  if payload is null or payload ->> 'phone_normalized' is null or payload ->> 'full_name' is null then
    raise exception 'Datos de cliente incompletos';
  end if;

  insert into public.customers (
    phone_normalized, phone_raw, full_name, email, whatsapp_opt_in, default_address, last_order_at
  )
  values (
    payload ->> 'phone_normalized',
    nullif(payload ->> 'phone_raw', ''),
    payload ->> 'full_name',
    nullif(payload ->> 'email', ''),
    coalesce((payload ->> 'whatsapp_opt_in')::boolean, true),
    nullif(payload ->> 'delivery_address', ''),
    now()
  )
  on conflict (phone_normalized) do update
    set full_name = excluded.full_name,
        email = coalesce(excluded.email, public.customers.email),
        whatsapp_opt_in = excluded.whatsapp_opt_in,
        updated_at = now()
  returning id into v_customer_id;

  insert into public.orders (
    customer_id, status, delivery_method, delivery_address, delivery_zone, delivery_notes, customer_notes
  )
  values (
    v_customer_id,
    'pending',
    nullif(payload ->> 'delivery_method', '')::public.delivery_method,
    nullif(payload ->> 'delivery_address', ''),
    nullif(payload ->> 'delivery_zone', ''),
    nullif(payload ->> 'delivery_notes', ''),
    nullif(payload ->> 'customer_notes', '')
  )
  returning id, order_number into v_order_id, v_number;

  for v_item in select * from jsonb_array_elements(coalesce(payload -> 'items', '[]'::jsonb))
  loop
    select * into v_product
    from public.products
    where id = (v_item ->> 'product_id')::uuid and is_active = true;

    if not found then
      raise exception 'Producto no disponible: %', v_item ->> 'product_id';
    end if;

    v_qty := coalesce((v_item ->> 'quantity')::integer, 0);
    if v_qty <= 0 then
      raise exception 'Cantidad inválida para %', v_product.name;
    end if;

    select b.name into v_brand from public.brands b where b.id = v_product.brand_id;

    -- Precio: solo si es visible y está definido en el catálogo.
    if v_product.is_price_visible and v_product.default_price is not null then
      v_unit_price := v_product.default_price;
      v_price_confirmed := true;
    else
      v_unit_price := null;
      v_price_confirmed := false;
    end if;

    insert into public.order_items (
      order_id, product_id, product_name_snapshot, brand_name_snapshot,
      presentation_snapshot, sku_snapshot, image_url_snapshot, quantity,
      unit_price, price_confirmed
    )
    values (
      v_order_id, v_product.id, v_product.name, v_brand,
      v_product.presentation, v_product.sku, v_product.image_url, v_qty,
      v_unit_price, v_price_confirmed
    );
  end loop;

  -- Totales del pedido: solo si todos los ítems tienen precio.
  select
    bool_and(unit_price is not null),
    sum(line_total)
  into v_all_priced, v_subtotal
  from public.order_items
  where order_id = v_order_id;

  update public.orders
  set subtotal = case when v_all_priced then v_subtotal else null end,
      total = case when v_all_priced then v_subtotal else null end
  where id = v_order_id;

  update public.customers
  set first_order_at = coalesce(first_order_at, now()), last_order_at = now()
  where id = v_customer_id;

  return v_number;
end;
$$;

revoke all on function public.create_order(jsonb) from public;
revoke all on function public.create_order(jsonb) from anon, authenticated;
grant execute on function public.create_order(jsonb) to service_role;
