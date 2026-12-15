# 07 — Implementación de la Fase 2

> Resumen técnico de lo construido en la Fase 2 (fundaciones), verificación realizada y pasos pendientes.

---

## 1. Qué se implementó

### Scaffold y tooling
- Next.js **15.5** (App Router) + React 19 + TypeScript strict + Tailwind CSS 3.
- ESLint (`next/core-web-vitals`) + Prettier (con plugin Tailwind).
- Scripts: `dev`, `build`, `start`, `lint`, `typecheck`, `format`, `db:types`, `admin:create`.
- `.env.example` + validación de entorno con Zod (`src/lib/env.ts`).

### Identidad visual aplicada
- Tokens de `docs/02` en `tailwind.config.ts` + `src/app/globals.css` (CSS variables, radios, sombras, animaciones).
- Tipografías Poppins + Inter vía `next/font`.
- Sistema de UI: `Button`, `Input`, `Textarea`, `Label`, `Badge`, `Card`, `Container`, `Spinner`.
- Logo: el original **no se movió ni modificó**. Se copió a `public/brand/` y se derivaron `logo-*.png`, `logo-mark-*.png`, `favicon.png` y `apple-touch-icon.png`.

### Base de datos (Supabase / Postgres)
Migraciones en `supabase/migrations/` (ordenadas):

| Archivo | Contenido |
|---------|-----------|
| `...0001_extensions_enums.sql` | Extensiones + ENUMs (`user_role`, `species`, `product_tier`, `availability_status`, `order_status`, `delivery_method`, `payment_method`) |
| `...0002_profiles.sql` | `profiles`, `touch_updated_at`, `is_admin()`, `is_staff()`, trigger `handle_new_user` |
| `...0003_catalog.sql` | `categories`, `brands`, `products` (+ índices, full-text, triggers) |
| `...0004_suppliers.sql` | `suppliers`, `supplier_products` |
| `...0005_customers.sql` | `customers` (único por `phone_normalized`) |
| `...0006_orders.sql` | `orders`, `order_items`, secuencia + trigger `PL-000001`, recálculo de líneas |
| `...0007_audit.sql` | `order_status_history`, `internal_notes`, trigger de log de estado |
| `...0008_functions.sql` | RPC `create_order` (solo service_role) y `get_order_by_number` (nro + teléfono) |
| `...0009_rls.sql` | RLS + políticas de todas las tablas |

- **Seed** en `supabase/seed.sql`: categorías Perros/Gatos, marca demo y 6 productos (económico/medio/premium por especie).

### Aplicación
- Layout público con header/footer de marca (`(shop)`).
- Home con hero, propuesta de valor, destacados (lee de Supabase con fallback) y CTA WhatsApp.
- Catálogo base `/catalogo` con filtro por especie (`?species=dog|cat`).
- Contacto `/contacto`.
- Login de staff `(auth)/login` con Server Action (`signInWithPassword`).
- Panel `/admin` protegido (middleware + `requireStaff`) con dashboard de métricas.
- Middleware de refresco de sesión y guard de `/admin`.
- Clientes Supabase: browser (`@supabase/ssr`), server (cookies), admin (service role, `server-only`).

---

## 2. Verificación realizada

| Check | Resultado |
|-------|-----------|
| `npm run typecheck` | ✅ sin errores |
| `npm run lint` | ✅ sin warnings/errores |
| `npm run build` | ✅ compila (7 rutas) |
| Smoke test producción | ✅ `/`, `/catalogo`, `/contacto`, `/login` → 200; `/admin` → 307 (redirect a login) |
| Logo original | ✅ intacto (no se movió ni sobrescribió) |

Rutas generadas por el build: `/` (estática), `/catalogo` (dinámica), `/contacto` (estática), `/login` (dinámica), `/admin` (dinámica, protegida).

---

## 3. Pasos pendientes (requieren entorno externo)

La validación **live** de las migraciones no se ejecutó porque el daemon de Docker no estaba activo en el entorno de desarrollo. Para completarla:

```bash
# 1) Abrir Docker Desktop y levantar Supabase local
supabase start
supabase db reset          # aplica migraciones + seed

# 2) Verificar RLS (ejemplo)
#    Con el rol anon, orders/customers deben devolver 0 filas y el INSERT debe fallar.
supabase db execute --file supabase/seed.sql   # si hiciera falta re-seed

# 3) Regenerar tipos desde la base real
npm run db:types

# 4) Crear el admin
npm run admin:create
```

### Checklist de validación de RLS (manual)
- `anon` → `select * from products` devuelve solo activos.
- `anon` → `select * from orders` / `customers` → 0 filas.
- `anon` → `insert into orders ...` → error (sin política).
- `create_order(...)` responde con `PL-000001` al invocarse con `service_role`.
- `get_order_by_number('PL-000001', '+549...')` devuelve datos solo con teléfono correcto.
- Staff (session) → ve pedidos/clientes; vendedor no puede escribir catálogo; admin sí.

---

## 4. Próxima fase

**Fase 3 — Tienda pública (catálogo):** filtros, orden, paginación, detalle de producto, SEO (`sitemap.ts`, `robots.ts`, JSON-LD), búsqueda full-text y pulido visual. Ver `docs/06-plan-desarrollo.md`.
