-- 0001: Extensiones y tipos enumerados
-- PetShop Luke — Fase 2

create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('seller', 'admin');
  end if;
  if not exists (select 1 from pg_type where typname = 'species') then
    create type public.species as enum ('dog', 'cat', 'general');
  end if;
  if not exists (select 1 from pg_type where typname = 'product_tier') then
    create type public.product_tier as enum ('economy', 'mid', 'premium');
  end if;
  if not exists (select 1 from pg_type where typname = 'availability_status') then
    create type public.availability_status as enum ('available', 'on_request', 'out_of_stock');
  end if;
  if not exists (select 1 from pg_type where typname = 'order_status') then
    create type public.order_status as enum ('pending', 'in_review', 'price_quoted', 'confirmed', 'preparing', 'delivered', 'cancelled');
  end if;
  if not exists (select 1 from pg_type where typname = 'delivery_method') then
    create type public.delivery_method as enum ('pickup', 'delivery');
  end if;
  if not exists (select 1 from pg_type where typname = 'payment_method') then
    create type public.payment_method as enum ('cash', 'transfer', 'mercadopago', 'other');
  end if;
end $$;
