-- 0008: Funciones de negocio (crear pedido / seguimiento)
-- PetShop Luke — Fase 2

-- Crea cliente (upsert por teléfono) + pedido + ítems en una sola transacción.
-- Uso: SOLO desde el servidor (Service Role). No se expone a anon/authenticated.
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

    insert into public.order_items (
      order_id, product_id, product_name_snapshot, brand_name_snapshot,
      presentation_snapshot, sku_snapshot, image_url_snapshot, quantity
    )
    values (
      v_order_id, v_product.id, v_product.name, v_brand,
      v_product.presentation, v_product.sku, v_product.image_url, v_qty
    );
  end loop;

  update public.customers
  set first_order_at = coalesce(first_order_at, now()), last_order_at = now()
  where id = v_customer_id;

  return v_number;
end;
$$;

revoke all on function public.create_order(jsonb) from public;
revoke all on function public.create_order(jsonb) from anon, authenticated;
grant execute on function public.create_order(jsonb) to service_role;

-- Seguimiento seguro: exige número de pedido + teléfono normalizado coincidente.
create or replace function public.get_order_by_number(p_number text, p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_items jsonb;
begin
  select o.* into v_order
  from public.orders o
  join public.customers c on c.id = o.customer_id
  where upper(o.order_number) = upper(p_number)
    and c.phone_normalized = p_phone
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'name', i.product_name_snapshot,
        'presentation', i.presentation_snapshot,
        'quantity', i.quantity,
        'unit_price', i.unit_price,
        'line_total', i.line_total
      )
      order by i.created_at
    ),
    '[]'::jsonb
  )
  into v_items
  from public.order_items i
  where i.order_id = v_order.id;

  return jsonb_build_object(
    'order_number', v_order.order_number,
    'status', v_order.status,
    'created_at', v_order.created_at,
    'subtotal', v_order.subtotal,
    'total', v_order.total,
    'currency', v_order.currency,
    'items', v_items
  );
end;
$$;

grant execute on function public.get_order_by_number(text, text) to anon, authenticated;
