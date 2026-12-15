# 04 — Modelo de base de datos

> Diseño lógico del esquema PostgreSQL (Supabase). **No incluye migraciones SQL**; es especificación para implementar en Fase 2.
> Convenciones: `snake_case`, PK `uuid` con `gen_random_uuid()`, timestamps `timestamptz`, `created_at`/`updated_at`, borrado lógico vía `is_active` donde aplique.

---

## 1. Diagrama de relaciones (ER resumido)

```
auth.users 1───1 profiles
                      │ author
customers 1───* orders 1───* order_items *───1 products *───1 brands
    │              │              │                   │
    │              │              └──1 suppliers ◀── supplier_products
    │              *                    (M:N vía supplier_products) ──* products
    └──* internal_notes                              products *───1 categories
orders 1───* internal_notes
orders 1───* order_status_history
categories 1───* categories (parent_id, jerarquía)
```

### Cardinalidades clave
- `customer` **1 : N** `orders` (un cliente por teléfono, muchos pedidos).
- `order` **1 : N** `order_items`; cada ítem conserva **snapshot** del producto.
- `product` **N : M** `suppliers` a través de `supplier_products`.
- `product` **N : 1** `category` y **N : 0..1** `brand`.
- `profile` (staff) **1 : N** `order_status_history`, `internal_notes`.

---

## 2. Tipos enumerados (ENUM)

| Enum | Valores | Uso |
|------|---------|-----|
| `user_role` | `seller`, `admin` | rol de `profiles` |
| `species` | `dog`, `cat`, `general` | categorías y productos |
| `product_tier` | `economy`, `mid`, `premium` | segmento de precio del alimento |
| `availability_status` | `available`, `on_request`, `out_of_stock` | disponibilidad (**sin stock propio**) |
| `order_status` | `pending`, `in_review`, `price_quoted`, `confirmed`, `preparing`, `delivered`, `cancelled` | ciclo de vida del pedido |
| `delivery_method` | `pickup`, `delivery` | forma de entrega |
| `payment_method` | `cash`, `transfer`, `mercadopago`, `other` | forma de pago |

> Regla: los ENUM se definen una vez; agregar valores requiere migración controlada.

---

## 3. Tablas

### 3.1 `profiles` — usuarios internos (staff)

**Objetivo:** representar vendedores y administradores. 1:1 con `auth.users`.

| Campo | Tipo | Restricciones | Notas |
|-------|------|---------------|-------|
| `id` | `uuid` | **PK**, `references auth.users(id) on delete cascade` | = id de Auth |
| `full_name` | `text` | not null | nombre visible |
| `role` | `user_role` | not null default `'seller'` | vendedor/admin |
| `phone` | `text` | null | contacto interno |
| `is_active` | `boolean` | not null default true | baja lógica |
| `created_at` | `timestamptz` | not null default `now()` | |
| `updated_at` | `timestamptz` | not null default `now()` | trigger |

- **PK:** `id`. **FK:** `id → auth.users(id)`.
- **Relaciones:** 1:N con `order_status_history`, `internal_notes`.
- **Índices:** `idx_profiles_role (role)`, `idx_profiles_is_active (is_active)`.
- **Trigger:** al insertar en `auth.users`, crear `profiles` (rol `seller` por defecto).

---

### 3.2 `customers` — clientes finales (sin cuenta)

**Objetivo:** identificar clientes por **teléfono normalizado**, sin registro. Asociar pedidos e historial.

| Campo | Tipo | Restricciones | Notas |
|-------|------|---------------|-------|
| `id` | `uuid` | **PK**, default `gen_random_uuid()` | |
| `phone_normalized` | `text` | **UNIQUE**, not null | E.164, ej. `+5491123456789` |
| `phone_raw` | `text` | null | tal como lo ingresó el cliente |
| `full_name` | `text` | not null | |
| `email` | `text` | null | opcional |
| `whatsapp_opt_in` | `boolean` | not null default true | consentimiento contacto |
| `default_address` | `text` | null | dirección habitual |
| `first_order_at` | `timestamptz` | null | primer pedido |
| `last_order_at` | `timestamptz` | null | último pedido |
| `notes` | `text` | null | notas visibles al staff (no PII sensible extra) |
| `created_at` | `timestamptz` | not null default `now()` | |
| `updated_at` | `timestamptz` | not null default `now()` | trigger |

- **PK:** `id`. **UNIQUE:** `phone_normalized`.
- **Relaciones:** 1:N con `orders`, `internal_notes`.
- **Índices:** `uq_customers_phone (phone_normalized)`, `idx_customers_last_order (last_order_at desc)`, `idx_customers_name (lower(full_name))`.
- **Identificación:** el servidor hace `upsert` por `phone_normalized` al crear pedido.

---

### 3.3 `categories` — categorías (jerárquicas)

**Objetivo:** organizar catálogo (ej. Perros → Alimentos, Gatos → Alimentos). Soporta subcategorías futuras.

| Campo | Tipo | Restricciones | Notas |
|-------|------|---------------|-------|
| `id` | `uuid` | **PK**, default `gen_random_uuid()` | |
| `parent_id` | `uuid` | null, **FK** → `categories(id) on delete set null` | jerarquía |
| `name` | `text` | not null | |
| `slug` | `text` | **UNIQUE**, not null | URL |
| `description` | `text` | null | SEO/UX |
| `species` | `species` | not null default `'general'` | perro/gato/general |
| `image_url` | `text` | null | Storage path |
| `sort_order` | `integer` | not null default 0 | orden de listado |
| `is_active` | `boolean` | not null default true | |
| `created_at`/`updated_at` | `timestamptz` | not null default `now()` | |

- **PK:** `id`. **FK:** `parent_id → categories(id)`.
- **Relaciones:** auto-referencial 1:N; 1:N con `products`.
- **Índices:** `uq_categories_slug (slug)`, `idx_categories_parent (parent_id)`, `idx_categories_active (is_active)`.

---

### 3.4 `brands` — marcas

**Objetivo:** marca comercial del producto (opcional por producto).

| Campo | Tipo | Restricciones | Notas |
|-------|------|---------------|-------|
| `id` | `uuid` | **PK**, default `gen_random_uuid()` | |
| `name` | `text` | not null | |
| `slug` | `text` | **UNIQUE**, not null | |
| `logo_url` | `text` | null | Storage |
| `description` | `text` | null | |
| `is_active` | `boolean` | not null default true | |
| `created_at`/`updated_at` | `timestamptz` | not null default `now()` | |

- **PK:** `id`. **Relaciones:** 1:N con `products`.
- **Índices:** `uq_brands_slug (slug)`, `idx_brands_active (is_active)`.

---

### 3.5 `products` — productos del catálogo

**Objetivo:** ítems publicables. **Sin control de stock propio**; disponibilidad se confirma manualmente. Precio de referencia público opcional; el precio final se fija por pedido.

| Campo | Tipo | Restricciones | Notas |
|-------|------|---------------|-------|
| `id` | `uuid` | **PK**, default `gen_random_uuid()` | |
| `name` | `text` | not null | |
| `slug` | `text` | **UNIQUE**, not null | |
| `sku` | `text` | **UNIQUE**, null | interno |
| `short_description` | `text` | null | listados |
| `description` | `text` | null | detalle largo |
| `category_id` | `uuid` | **FK** → `categories(id) on delete set null` | |
| `brand_id` | `uuid` | null, **FK** → `brands(id) on delete set null` | opcional |
| `species` | `species` | not null | dog/cat |
| `presentation` | `text` | null | "3 kg", "15 kg", "Bulto 10 kg" |
| `weight_kg` | `numeric(10,2)` | null | peso numérico |
| `tier` | `product_tier` | null | economy/mid/premium |
| `availability` | `availability_status` | not null default `'on_request'` | confirmación manual |
| `default_cost` | `numeric(12,2)` | null | costo de referencia (interno) |
| `default_price` | `numeric(12,2)` | null | precio venta referencia |
| `price_note` | `text` | null | ej. "Precio a confirmar" |
| `currency` | `text` | not null default `'ARS'` | |
| `is_price_visible` | `boolean` | not null default false | mostrar precio o "consultar" |
| `image_url` | `text` | null | imagen principal (Storage) |
| `gallery` | `text[]` | null | rutas adicionales |
| `is_active` | `boolean` | not null default true | publicado |
| `is_featured` | `boolean` | not null default false | destacados home |
| `meta_title` | `text` | null | SEO |
| `meta_description` | `text` | null | SEO |
| `sort_order` | `integer` | not null default 0 | |
| `created_at`/`updated_at` | `timestamptz` | not null default `now()` | |

- **PK:** `id`. **FK:** `category_id`, `brand_id`.
- **Relaciones:** N:1 con category/brand; 1:N con `order_items`; N:M con `suppliers` vía `supplier_products`.
- **Índices:**
  - `uq_products_slug (slug)`, `uq_products_sku (sku)`
  - `idx_products_category (category_id)`, `idx_products_brand (brand_id)`
  - `idx_products_species (species)`, `idx_products_tier (tier)`
  - `idx_products_active (is_active)`, `idx_products_featured (is_featured)`
  - **Búsqueda full-text:** GIN sobre `to_tsvector('spanish', name || ' ' || coalesce(description,''))`.
- **Nota:** no hay columna `stock`; la disponibilidad es un estado, no una cantidad.

---

### 3.6 `suppliers` — proveedores

**Objetivo:** registrar proveedores con quienes se consulta disponibilidad/precio.

| Campo | Tipo | Restricciones | Notas |
|-------|------|---------------|-------|
| `id` | `uuid` | **PK**, default `gen_random_uuid()` | |
| `name` | `text` | not null | |
| `contact_name` | `text` | null | |
| `phone` | `text` | null | |
| `whatsapp` | `text` | null | |
| `email` | `text` | null | |
| `address` | `text` | null | |
| `notes` | `text` | null | |
| `is_active` | `boolean` | not null default true | |
| `created_at`/`updated_at` | `timestamptz` | not null default `now()` | |

- **PK:** `id`. **Relaciones:** N:M con `products`; 1:N con `order_items` (proveedor elegido).
- **Índices:** `idx_suppliers_name (lower(name))`, `idx_suppliers_active (is_active)`.

---

### 3.7 `supplier_products` — oferta por proveedor (N:M)

**Objetivo:** qué proveedor ofrece qué producto, a qué costo y disponibilidad. Permite comparar y elegir.

| Campo | Tipo | Restricciones | Notas |
|-------|------|---------------|-------|
| `id` | `uuid` | **PK**, default `gen_random_uuid()` | |
| `supplier_id` | `uuid` | not null, **FK** → `suppliers(id) on delete cascade` | |
| `product_id` | `uuid` | not null, **FK** → `products(id) on delete cascade` | |
| `supplier_sku` | `text` | null | código en el proveedor |
| `cost_price` | `numeric(12,2)` | null | costo informado |
| `currency` | `text` | not null default `'ARS'` | |
| `availability` | `availability_status` | null | disponibilidad del proveedor |
| `lead_time_days` | `integer` | null | demora estimada |
| `last_checked_at` | `timestamptz` | null | última verificación |
| `is_preferred` | `boolean` | not null default false | proveedor preferido |
| `notes` | `text` | null | |
| `created_at`/`updated_at` | `timestamptz` | not null default `now()` | |

- **PK:** `id`. **FK:** `supplier_id`, `product_id`.
- **UNIQUE:** `(supplier_id, product_id)`.
- **Índices:** `uq_supplier_products (supplier_id, product_id)`, `idx_supplier_products_product (product_id)`, `idx_supplier_products_preferred (product_id, is_preferred) where is_preferred`.

---

### 3.8 `orders` — pedidos

**Objetivo:** cabecera del pedido. Número único `PL-000001`. Conserva totales acordados y datos de entrega/contacto.

| Campo | Tipo | Restricciones | Notas |
|-------|------|---------------|-------|
| `id` | `uuid` | **PK**, default `gen_random_uuid()` | |
| `order_number` | `text` | **UNIQUE**, not null | `PL-000001` (trigger) |
| `customer_id` | `uuid` | not null, **FK** → `customers(id) on delete restrict` | |
| `status` | `order_status` | not null default `'pending'` | ciclo de vida |
| `subtotal` | `numeric(12,2)` | null | suma de ítems con precio |
| `total` | `numeric(12,2)` | null | total acordado |
| `currency` | `text` | not null default `'ARS'` | |
| `payment_method` | `payment_method` | null | |
| `delivery_method` | `delivery_method` | null | |
| `delivery_address` | `text` | null | |
| `delivery_zone` | `text` | null | CABA / Vicente López / Olivos / otro |
| `delivery_notes` | `text` | null | |
| `customer_notes` | `text` | null | comentario del cliente |
| `whatsapp_sent_at` | `timestamptz` | null | cuándo se abrió/envió WA |
| `confirmed_at` | `timestamptz` | null | precio confirmado |
| `delivered_at` | `timestamptz` | null | entregado |
| `cancelled_at` | `timestamptz` | null | cancelado |
| `created_at`/`updated_at` | `timestamptz` | not null default `now()` | |

- **PK:** `id`. **FK:** `customer_id`.
- **Relaciones:** N:1 customer; 1:N `order_items`, `order_status_history`, `internal_notes`.
- **Índices:** `uq_orders_number (order_number)`, `idx_orders_customer (customer_id)`, `idx_orders_status (status)`, `idx_orders_created (created_at desc)`, `idx_orders_zone (delivery_zone)`.
- **Generación de `order_number`:** secuencia `order_number_seq` + función/trigger `set_order_number()` → `'PL-' || lpad(nextval('order_number_seq')::text, 6, '0')`. Atómico y sin colisiones.

---

### 3.9 `order_items` — ítems del pedido (snapshot histórico)

**Objetivo:** conservar **copia histórica** del producto, presentación, costo y precio acordado al momento del pedido. Los cambios posteriores en `products` no alteran el pedido.

| Campo | Tipo | Restricciones | Notas |
|-------|------|---------------|-------|
| `id` | `uuid` | **PK**, default `gen_random_uuid()` | |
| `order_id` | `uuid` | not null, **FK** → `orders(id) on delete cascade` | |
| `product_id` | `uuid` | null, **FK** → `products(id) on delete set null` | referencial, no crítico |
| `supplier_id` | `uuid` | null, **FK** → `suppliers(id) on delete set null` | proveedor elegido |
| `product_name_snapshot` | `text` | not null | copia |
| `brand_name_snapshot` | `text` | null | copia |
| `presentation_snapshot` | `text` | null | copia |
| `sku_snapshot` | `text` | null | copia |
| `image_url_snapshot` | `text` | null | copia |
| `quantity` | `integer` | not null, `check (quantity > 0)` | |
| `unit_cost` | `numeric(12,2)` | null | costo cargado por vendedor |
| `unit_price` | `numeric(12,2)` | null | precio venta acordado |
| `line_total` | `numeric(12,2)` | null | `unit_price * quantity` |
| `price_confirmed` | `boolean` | not null default false | precio confirmado |
| `notes` | `text` | null | |
| `created_at`/`updated_at` | `timestamptz` | not null default `now()` | |

- **PK:** `id`. **FK:** `order_id`, `product_id` (set null), `supplier_id` (set null).
- **Relaciones:** N:1 order/product/supplier.
- **Índices:** `idx_order_items_order (order_id)`, `idx_order_items_product (product_id)`, `idx_order_items_supplier (supplier_id)`.
- **Invariante:** `line_total` se recalcula por trigger o en servidor = `unit_price * quantity` (si `unit_price` no es null).

---

### 3.10 `order_status_history` — auditoría de estados

**Objetivo:** registrar cada cambio de estado con autor y fecha.

| Campo | Tipo | Restricciones | Notas |
|-------|------|---------------|-------|
| `id` | `uuid` | **PK**, default `gen_random_uuid()` | |
| `order_id` | `uuid` | not null, **FK** → `orders(id) on delete cascade` | |
| `status` | `order_status` | not null | estado resultante |
| `changed_by` | `uuid` | null, **FK** → `profiles(id) on delete set null` | null = sistema |
| `comment` | `text` | null | detalle del cambio |
| `created_at` | `timestamptz` | not null default `now()` | |

- **PK:** `id`. **FK:** `order_id`, `changed_by`.
- **Índices:** `idx_osh_order (order_id)`, `idx_osh_created (order_id, created_at desc)`.
- **Trigger:** al actualizar `orders.status`, insertar fila automáticamente.

---

### 3.11 `internal_notes` — notas internas

**Objetivo:** observaciones del staff, asociadas a un pedido y/o cliente. **Nunca** visibles al cliente.

| Campo | Tipo | Restricciones | Notas |
|-------|------|---------------|-------|
| `id` | `uuid` | **PK**, default `gen_random_uuid()` | |
| `order_id` | `uuid` | null, **FK** → `orders(id) on delete cascade` | |
| `customer_id` | `uuid` | null, **FK** → `customers(id) on delete cascade` | |
| `author_id` | `uuid` | not null, **FK** → `profiles(id) on delete restrict` | |
| `body` | `text` | not null | contenido |
| `pinned` | `boolean` | not null default false | destacada |
| `created_at`/`updated_at` | `timestamptz` | not null default `now()` | |

- **PK:** `id`. **FK:** `order_id`, `customer_id`, `author_id`.
- **CHECK:** `(order_id is not null) or (customer_id is not null)`.
- **Índices:** `idx_notes_order (order_id)`, `idx_notes_customer (customer_id)`, `idx_notes_author (author_id)`.

---

## 4. Funciones, triggers y objetos recomendados

| Objeto | Tipo | Descripción |
|--------|------|-------------|
| `order_number_seq` | sequence | fuente atómica de `PL-000001` |
| `set_order_number()` | trigger fn | asigna `order_number` en INSERT de `orders` |
| `log_order_status()` | trigger fn | inserta en `order_status_history` al cambiar estado |
| `recalc_line_total()` | trigger fn | calcula `order_items.line_total` |
| `touch_updated_at()` | trigger fn | setea `updated_at = now()` (reutilizable) |
| `handle_new_user()` | trigger fn | crea `profiles` al registrarse en Auth |
| `is_admin()` | función SQL | `exists(select 1 from profiles where id=auth.uid() and role='admin')` |
| `is_staff()` | función SQL | `exists(... role in ('seller','admin') and is_active)` |
| `create_order(payload jsonb)` | RPC `security definer` | transacción: upsert customer + insert order/items + nro, devuelve `order_number` |
| `get_order_by_number(p, phone)` | RPC `security definer` | consulta de seguimiento verificando **número + teléfono** |
| `v_orders_dashboard` | vista | pedidos con cliente, total y estado para el panel |

---

## 5. Row Level Security (RLS) — resumen

RLS **habilitado en todas las tablas**. Detalle de políticas en `05-flujo-funcional.md` §Seguridad. Resumen por tabla:

| Tabla | `anon` (público) | `authenticated` staff |
|-------|------------------|-----------------------|
| `products`, `categories`, `brands` | SELECT solo `is_active = true` | SELECT todo; escritura solo `is_admin()` |
| `suppliers`, `supplier_products` | **sin acceso** | SELECT/escritura según rol |
| `customers` | **sin acceso** (ni select ni insert) | SELECT/escritura `is_staff()` |
| `orders`, `order_items` | Insert/Select **denegado** (los maneja el servidor con Service Role) | SELECT/UPDATE `is_staff()` |
| `order_status_history` | sin acceso | SELECT `is_staff()`; INSERT por trigger/definer |
| `internal_notes` | sin acceso | SELECT/escritura `is_staff()` |
| `profiles` | sin acceso | SELECT propio o `is_admin()`; escritura `is_admin()` |
| `auth.users` | gestionado por Supabase Auth | — |

> **Clave de seguridad:** el rol `anon` **nunca** puede leer `orders`, `order_items` ni `customers`. La creación de pedidos ocurre en el servidor con Service Role (que omite RLS) tras validación.

---

## 6. Notas de integridad y rendimiento

- **Montos:** `numeric(12,2)` (nunca `float`) para evitar errores de redondeo.
- **Moneda:** `currency` por registro (preparado para futuras variaciones).
- **Borrado:** `products`, `categories`, `brands`, `suppliers` usan `is_active`; los `order_items` sobreviven con snapshot (`on delete set null` de la FK).
- **PII:** `customers.email/phone` son datos personales → acceso restringido y minimización (ver `05` §Seguridad).
- **Rendimiento:** índices en FKs y filtros de listado (status, species, category, active). Full-text GIN en productos. Paginación por cursor (`created_at`, `id`).
- **Histórico de precios:** garantizado por el snapshot de `order_items`; opcional tabla `product_price_history` en fase futura.

→ Continuar con `05-flujo-funcional.md`.
