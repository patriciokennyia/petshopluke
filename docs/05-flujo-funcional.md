# 05 — Flujo funcional

> Circuito completo de compra, funcionamiento del negocio, errores, seguridad, permisos y experiencia de usuario (navegación y mobile-first).

---

## 1. Contexto del negocio

- Tienda online de productos para **perros y gatos**.
- **Sin stock propio inicial**: se trabaja con proveedores.
- El pedido se guarda en la DB y la atención continúa por **WhatsApp**.
- El vendedor consulta disponibilidad/precio al proveedor, **carga costo y precio manualmente**, y **confirma el precio al cliente por WhatsApp**.
- Compra y entrega se coordinan manualmente.
- **Zonas iniciales:** CABA, Vicente López, Olivos y alrededores.
- **Catálogo inicial:** alimentos perro/gato, con tres niveles (económico, medio, premium) por especie. Accesorios/higiene en fases posteriores.

---

## 2. Actores y permisos

| Acción | Visitante | Vendedor | Administrador |
|--------|:---------:|:--------:|:-------------:|
| Ver catálogo | ✅ | ✅ | ✅ |
| Agregar al carrito / crear pedido | ✅ | ✅ | ✅ |
| Ver **sus** pedidos (por nro+teléfono) | ✅ (propios) | — | — |
| Ver todos los pedidos | ❌ | ✅ | ✅ |
| Ver clientes e historial | ❌ | ✅ | ✅ |
| Cargar costo/precio, actualizar estado | ❌ | ✅ | ✅ |
| Gestionar productos/categorías/marcas | ❌ | ❌ | ✅ |
| Gestionar proveedores | ❌ | ❌ (consulta) | ✅ |
| Gestionar usuarios | ❌ | ❌ | ✅ |
| Ver ventas/estadísticas | ❌ | parcial | ✅ |
| Configuración general | ❌ | ❌ | ✅ |

> **Nunca** un visitante puede consultar pedidos o datos de otros clientes. Ver §6.

---

## 3. Flujo de compra (paso a paso)

| # | Paso | Actor | Sistema / Detalle |
|---|------|-------|-------------------|
| 1 | Ingresa a la web | Visitante | Home con destacados y categorías |
| 2 | Consulta productos | Visitante | Catálogo con filtros (especie, categoría, marca, tier) |
| 3 | Agrega al carrito | Visitante | Carrito local (`localStorage`), sin login |
| 4 | Completa datos | Visitante | Nombre, teléfono, email opcional, zona, dirección, notas |
| 5 | Envía el pedido | Visitante | Server Action valida (Zod) + anti-spam |
| 6 | Server registra el pedido | Servidor | Upsert `customers` por teléfono; insert `orders` + `order_items` (service role / RPC `create_order`) |
| 7 | Se genera el número | DB | `order_number` = `PL-000001` (secuencia + trigger) |
| 8 | Se abre WhatsApp | Cliente → Tienda | Deep link `wa.me` con resumen prellenado (nro, ítems, datos) |
| 9 | Vendedor consulta proveedor | Vendedor | Panel: ve pedido `pending`, consulta `supplier_products` |
| 10 | Carga costo y precio | Vendedor | Actualiza `order_items.unit_cost/unit_price`, estado → `price_quoted` |
| 11 | Comunica precio final | Vendedor | Por WhatsApp al cliente |
| 12 | Cliente confirma compra | Cliente/Vendedor | Estado → `confirmed` (`confirmed_at`) |
| 13 | Prepara y entrega | Vendedor | `preparing` → `delivered` (`delivered_at`) |
| 14 | Queda en historial | Sistema | `order_status_history` + `internal_notes`; visible en panel |

### 3.1 Diagrama de estados del pedido

```
pending ──▶ in_review ──▶ price_quoted ──▶ confirmed ──▶ preparing ──▶ delivered
   │            │              │              │
   └────────────┴──────────────┴──────────────┴──────▶ cancelled
```

- `pending`: recién creado por el cliente (precio a confirmar).
- `in_review`: el vendedor está consultando al proveedor.
- `price_quoted`: costo/precio cargados y comunicados.
- `confirmed`: cliente aceptó el precio.
- `preparing`: armado/coordinación de entrega.
- `delivered`: entregado.
- `cancelled`: cancelado (registrar motivo en `order_status_history.comment`).

### 3.2 Contenido del mensaje de WhatsApp (prellenado)

```
Hola PetShop Luke! Quiero confirmar mi pedido PL-000123.
- 1x Alimento Perro Premium 15 kg
- 2x Alimento Gato Económico 3 kg
Nombre: Juan Pérez
Zona: Vicente López
Gracias!
```
> El mensaje lo genera el **servidor** después de persistir el pedido. No incluye datos de otros pedidos. El número de la tienda sale de `NEXT_PUBLIC_WHATSAPP_NUMBER`.

---

## 4. Funcionamiento del negocio (backoffice)

1. **Recepción:** el pedido aparece en el dashboard en `pending`, con badge y orden por fecha.
2. **Consulta al proveedor:** el vendedor abre el pedido, revisa los productos y consulta `supplier_products` (proveedor, costo, disponibilidad, lead time).
3. **Carga de precios:** edita `unit_cost` y `unit_price` por ítem; el sistema calcula `line_total` y `total`. Estado → `price_quoted`.
4. **Comunicación:** envía el precio al cliente por WhatsApp (botón con plantilla).
5. **Confirmación:** si acepta → `confirmed`; si no → `cancelled` con motivo.
6. **Entrega:** coordina pago/entrega (efectivo/transferencia/MercadoPago). `preparing` → `delivered`.
7. **Registro:** cada cambio queda en `order_status_history`; notas internas en `internal_notes`.
8. **Cliente/historial:** el cliente queda vinculado por teléfono; el vendedor ve su historial (`orders`, `customers`).

---

## 5. Manejo de errores (flujo y resolución)

| # | Error posible | Detección | Resolución / UX |
|---|---------------|-----------|------------------|
| E1 | Teléfono inválido | Zod (formato E.164 AR) | mensaje inline, no envía; sugerir formato |
| E2 | Carrito vacío | validación server | bloquear envío; volver al catálogo |
| E3 | Cantidad ≤ 0 o no numérica | Zod / CHECK DB | error inline |
| E4 | Producto inactivo/eliminado al enviar | revalidación en server | quitar ítem, avisar y permitir continuar |
| E5 | Falla al guardar pedido (DB down) | try/catch server | no abrir WhatsApp; page de error con reintento; log |
| E6 | Duplicado por doble clic | idempotency key / disable botón | evitar pedidos duplicados |
| E7 | Spam/bots | honeypot + CAPTCHA + rate limit | bloquear creación |
| E8 | Número de pedido no generado | trigger secuencia | transacción rollback; reintento |
| E9 | WhatsApp no abre (sin app) | detección | ofrecer copiar resumen + link alternativo |
| E10 | El cliente quiere ver su pedido | requiere nro+teléfono | solo muestra si ambos coinciden |
| E11 | Vendedor carga precio erróneo | auditoría | corrección permitida pre-`delivered`; queda en historial |
| E12 | Cancelación tardía | regla de negocio | permitir hasta `delivered`, registrar motivo |
| E13 | Sesión de staff expirada | middleware | redirect a login preservando retorno |
| E14 | Intento de acceso a pedido ajeno | RLS/RPC | denegar (404/403), log |

**Principios:** validar en cliente (UX) **y** en servidor (seguridad); nunca confiar en el navegador; mensajes claros sin filtrar datos sensibles.

---

## 6. Seguridad

### 6.1 Acceso público al catálogo
- `products`/`categories`/`brands`: RLS `SELECT` solo `is_active = true` para `anon`.
- Sin datos sensibles en catálogo. Imágenes en bucket público de lectura.

### 6.2 Creación de pedidos sin cuenta
- El `anon` **no** inserta en `orders`/`customers`.
- El **servidor** (Service Role / RPC `security definer`) crea cliente y pedido tras validación Zod, normalización de teléfono, anti-spam y revalidación de ítems.
- Idempotencia para evitar duplicados.

### 6.3 Protección de datos personales (PII)
- Minimización: solo nombre, teléfono, email opcional, dirección.
- Acceso a `customers` **solo staff** (RLS).
- No registrar PII en logs; enmascarar teléfono/email en trazas.
- Consentimiento de contacto WhatsApp (`whatsapp_opt_in`).
- Retención y borrado según política (definir en Fase 2). Cifrado en tránsito (HTTPS) y en reposo (Supabase).

### 6.4 Acceso privado del vendedor
- Login Supabase Auth; middleware protege `/admin/**`.
- Server Actions verifican sesión + `is_staff()`.
- RLS: staff puede leer `orders`, `customers`, `internal_notes`.

### 6.5 Acceso administrativo
- Solo rol `admin` para ABM de productos/categorías/marcas/proveedores/usuarios.
- Verificación en middleware + Server Action + RLS (`is_admin()`).

### 6.6 Seguridad de operaciones de servidor
- `SUPABASE_SERVICE_ROLE_KEY` **solo** en servidor (nunca `NEXT_PUBLIC_`).
- Validación de entrada con Zod; parametrización de queries (supabase-js).
- Rate limiting en creación de pedidos y login.
- CAPTCHA (Turnstile) opcional en el formulario.
- CORS/headers seguros (Next.js defaults + CSP en Fase 2).
- Errores genéricos al cliente; detalle solo en logs.

### 6.7 Políticas RLS (definición)

```sql
-- Catálogo público (lectura)
create policy "public read products"
  on products for select to anon, authenticated
  using (is_active = true);

-- Escritura de catálogo solo admin
create policy "admin write products"
  on products for all to authenticated
  using (is_admin()) with check (is_admin());

-- Staff lee pedidos
create policy "staff read orders"
  on orders for select to authenticated
  using (is_staff());

-- Staff actualiza pedidos
create policy "staff update orders"
  on orders for update to authenticated
  using (is_staff()) with check (is_staff());

-- SIN política de INSERT/SELECT para anon en orders/customers (denegado por defecto)

-- Clientes: solo staff
create policy "staff read customers"
  on customers for select to authenticated using (is_staff());

-- Profiles: cada uno el suyo; admin todos
create policy "own profile"
  on profiles for select to authenticated
  using (id = auth.uid() or is_admin());
```

> RLS **habilitado en todas las tablas**. Las funciones `is_admin()`/`is_staff()` son `security definer` de solo lectura sobre `profiles` para evitar recursión.

### 6.8 Garantía anti-fuga entre clientes
1. `anon` sin `SELECT` en `orders`/`order_items`/`customers`.
2. Seguimiento del cliente solo vía RPC `get_order_by_number(order_number, phone)` que **exige ambos** y devuelve datos mínimos.
3. Acceso del staff mediado por RLS + sesión.
4. Resultado: **imposible** que un visitante enumere o lea pedidos ajenos.

---

## 7. Experiencia de usuario — mapa de navegación

### 7.1 Público (tienda)

```
Inicio
├── Catálogo
│   ├── Perros  ──▶ Detalle de producto
│   └── Gatos   ──▶ Detalle de producto
├── Carrito
│   └── Datos del pedido ──▶ Confirmación (PL-000001) ──▶ WhatsApp
├── Seguimiento de pedido (nro + teléfono)
└── Contacto
```

Páginas: **Inicio · Catálogo · Perros · Gatos · Detalle de producto · Carrito · Datos del pedido · Confirmación · Contacto** (+ Seguimiento por nro).

### 7.2 Privado (panel)

```
Login
└── Dashboard
    ├── Pedidos (lista + detalle + estados + precios)
    ├── Clientes (lista + historial por teléfono)
    ├── Productos (ABM, imágenes, precios ref.)
    ├── Categorías / Marcas  (admin)
    ├── Proveedores + supplier_products (admin)
    ├── Usuarios (admin)
    └── Configuración (admin)
```

---

## 8. Experiencia mobile-first

> La mayoría del tráfico será móvil (redes/WhatsApp). Diseñar primero para ~360–430 px.

### 8.1 Principios
- **Una columna**, targets táctiles ≥ 44 px, CTA "Agregar al carrito" fijo/visible.
- **Navegación inferior** o drawer accesible; búsqueda visible.
- **Imágenes optimizadas** (WebP, lazy) y carga progresiva.
- **Checkout corto** en un único paso con validación inline.
- **Sticky cart bar** con total y botón "Continuar".
- WhatsApp como CTA secundario siempre accesible.

### 8.2 Recorrido móvil
1. Home → tocar categoría (Perros/Gatos) sin scroll excesivo.
2. Grid de 2 columnas de productos (tarjetas grandes, precio claro).
3. Detalle: imagen full-width, presentación, precio/"Consultar", "Agregar".
4. Carrito: lista editable, total; "Continuar".
5. Datos: form corto; teclado numérico para teléfono; zona por select.
6. Confirmación: número grande, resumen y botón "Enviar por WhatsApp".

### 8.3 Accesibilidad
- Contraste AA (tokens de `02`), foco visible, labels asociados, texto alternativo en imágenes, navegación por teclado, respeto a `prefers-reduced-motion`.

---

## 9. KPIs y métricas (para panel)

- Pedidos por estado/día; tasa de confirmación (`confirmed`/`price_quoted`).
- Ticket promedio; productos más pedidos; zonas más frecuentes.
- Tiempo medio entre `pending` → `price_quoted` → `confirmed`.

→ Continuar con `06-plan-desarrollo.md`.
