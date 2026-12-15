# 03 — Arquitectura técnica

> Stack objetivo, responsabilidades, arquitectura frontend/backend, seguridad de acceso, imágenes, variables de entorno, despliegue y estructura de carpetas.
> **Esta fase no implementa nada**: solo define y documenta.

---

## 1. Stack y responsabilidades

| Tecnología | Responsabilidad en PetShop Luke |
|------------|---------------------------------|
| **Next.js (App Router)** | Framework full-stack: rutas, rendering (RSC), Server Actions, Route Handlers, middleware, optimización de imágenes |
| **TypeScript** | Tipado estático de dominio, contratos y UI; seguridad en tiempo de compilación |
| **Tailwind CSS** | Sistema de estilos utilitario con tokens de diseño (paleta de `02`) |
| **Supabase** | Backend as a Service: Postgres, Auth, Storage y API autogenerada |
| **PostgreSQL** | Base de datos relacional; fuente de verdad de catálogo, pedidos, clientes |
| **Supabase Auth** | Autenticación de usuarios internos (vendedor/admin); el cliente final **no** se registra |
| **Supabase Storage** | Almacenamiento y CDN de imágenes de productos y logos derivados |
| **Vercel** | Hosting del frontend/backends Next.js, CI/CD, preview deployments, edge |

**Sin tecnologías innecesarias.** No se incorpora ORM pesado (se usa `supabase-js` + tipos generados), ni gestor de estado global (bastan Server Components + estado local del carrito), ni framework de UI pesado (Tailwind + componentes propios). Validación con **Zod** (liviana, estándar) y **react-hook-form** para formularios complejos del admin.

---

## 2. Vista general de la arquitectura

```
┌──────────────────────────────────────────────────────────────┐
│                        NAVEGADOR (cliente)                     │
│   – Catálogo público (RSC)   – Carrito (estado local)          │
│   – Panel privado (staff)                                       │
└───────────────┬───────────────────────────────┬───────────────┘
                │ HTTPS                          │ HTTPS
                ▼                                ▼
┌────────────────────────────┐      ┌────────────────────────────┐
│      VERCEL (Next.js)       │      │        SUPABASE             │
│                             │      │                             │
│  App Router (RSC)           │      │  Postgres  ── RLS           │
│  Server Actions / Handlers  │─────▶│  Auth      ── JWT           │
│  Middleware (auth guard)    │      │  Storage   ── buckets/CDN   │
│  Service Role (server only) │      │  PostgREST (API)            │
└────────────────────────────┘      └────────────────────────────┘
                │
                ▼
        WhatsApp (deep link ia pedido persistido)
```

**Principio rector:** el navegador **nunca** accede directamente a tablas sensibles. El catálogo se lee con la clave `anon` bajo RLS de solo-lectura; **toda escritura y lectura de pedidos/clientes se hace en el servidor**.

---

## 3. Arquitectura frontend

- **App Router** con React Server Components por defecto; Client Components (`"use client"`) solo donde hay interactividad (carrito, formularios, menús).
- **Route Groups**:
  - `app/(shop)/…` → tienda pública (layout con header/footer de marca).
  - `app/(admin)/…` → panel privado (layout con sidebar; protegido por middleware).
  - `app/(auth)/login` → autenticación de staff.
- **Rendering por tipo de página:**

| Página | Estrategia | Motivo |
|--------|-----------|--------|
| Home | ISR / Static + revalidate | catálogo cambia poco |
| Catálogo / categorías | ISR (`revalidate`) | SEO + performance |
| Detalle de producto | ISR + `generateStaticParams` (opcional) | SEO, rápido |
| Carrito | Client | estado del navegador |
| Checkout / datos | Client + Server Action | validación y envío |
| Confirmación | Server (por `order_number`) | requiere lectura server-side |
| Admin | Dynamic / SSR (no cache) | datos privados en tiempo real |

- **Estado del carrito:** Context + `localStorage` (persistencia). Sin Redux.
- **Formularios:** Zod + react-hook-form; Server Actions para envío.
- **Imágenes:** `next/image` con `remotePatterns` apuntando a `*.supabase.co`; transformaciones de Supabase.
- **Estilos:** Tailwind con tokens de `02`; `next/font` para Poppins/Inter.
- **Accesibilidad:** componentes accesibles (focus visible, labels, roles), contraste AA.

---

## 4. Arquitectura backend

Dos mecanismos, elegidos por caso:

1. **Server Actions** (`"use server"`) — mutaciones del flujo de compra y del admin: crear pedido, actualizar estado, cargar precio/costo, ABM de productos.
2. **Route Handlers** (`app/api/...`) — cuando se necesita una URL HTTP clara o integración: webhooks, endpoints de revalidación, healthcheck.

**Reglas de capas (Clean/DDD pragmático):**
```
UI (RSC/Client) 
   → Server Action / Route Handler (orquestación + validación Zod)
      → Servicios de dominio (orders, catalog, customers)
         → Capa de datos (repositorios supabase-js)
            → Supabase/Postgres (RLS)
```
- La **lógica de negocio** vive en `src/modules/*/server` (servicios), no en componentes.
- El **acceso a datos** se encapsula en funciones de repositorio; las queries no se escriben dentro de componentes.
- Los **tipos de dominio** viven en `src/modules/*/types` y los tipos de DB se generan con Supabase CLI.

**Generación de número de pedido (`PL-000001`)**: se realiza en base de datos (secuencia + trigger) para garantizar atomicidad ante concurrencia (ver `04`). El servidor **no** calcula el número con un `count()+1` (condición de carrera).

---

## 5. Acceso a base de datos

- **Cliente (navegador):** `@supabase/supabase-js` con `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Solo catálogo público (RLS de lectura).
- **Servidor (Next.js):** `@supabase/ssr` con cookies para sesión de staff; y un cliente **Service Role** (`SUPABASE_SERVICE_ROLE_KEY`) **exclusivo del servidor** para operaciones privilegiadas (crear pedido, leer pedidos por número, ABM). **Nunca** se expone al cliente ni se prefija con `NEXT_PUBLIC_`.
- **Tipado:** generar `Database` types con `supabase gen types typescript` → `src/database/types.ts`.
- **Migraciones:** SQL versionado en `supabase/migrations/` (Fase 2+). Sin migraciones en esta fase.

### Patrón de seguridad para pedidos anónimos
El cliente **no** inserta filas directamente. El formulario envía a un **Server Action** que:
1. Valida con Zod (datos, cantidades, honeypot/CAPTCHA).
2. Normaliza el teléfono (E.164).
3. Usa **Service Role** para `upsert` del customer + `insert` del order y `order_items`, dentro de una transacción lógica (función RPC `create_order` recomendada, `security definer`).
4. Devuelve `order_number` para abrir WhatsApp.

Así, la tabla `orders` **no** tiene política de `INSERT`/`SELECT` para `anon`.

---

## 6. Autenticación

- **Solo staff** (vendedor/admin) se autentica. **El cliente final NO tiene cuenta** (requisito).
- **Supabase Auth** con email + contraseña (mínimo). Opcional: magic link. Sin registro público: las cuentas se crean **desde el panel admin** (invitación) o directamente por el administrador.
- Flujo: `/login` → Supabase Auth → sesión en cookie (SSR) → middleware protege `/admin/**`.
- Al crear usuario en Auth, un **trigger** crea la fila en `profiles` con rol por defecto `seller` (el admin asigna rol).
- Sesión gestionada con `@supabase/ssr` (`createServerClient` en servidor, `createBrowserClient` en cliente).

---

## 7. Autorización

- **Roles:** `seller` y `admin` (enum `user_role`), almacenados en `profiles.role`.
- **Defensa en capas:**
  1. **Middleware** (`middleware.ts`): redirige a `/login` si no hay sesión en rutas `/admin/**`.
  2. **Server Actions / handlers:** verifican sesión y rol antes de ejecutar (helper `requireRole('admin')`).
  3. **RLS en Postgres:** última línea de defensa; las políticas usan funciones `is_staff()` / `is_admin()` basadas en `auth.uid()` → `profiles`.
- **Funciones SQL auxiliares** (documentadas en `04`): `is_admin()`, `is_staff()`.
- **Vendedor vs Admin:** vendedor gestiona pedidos/clientes/precios; admin además gestiona productos, categorías, marcas, proveedores, usuarios y configuración. La matriz de permisos se detalla en `05`.

---

## 8. Gestión de imágenes (Supabase Storage)

- **Buckets propuestos:**
  | Bucket | Acceso | Contenido |
  |--------|--------|-----------|
  | `product-images` | **público (lectura)**, escritura solo staff | fotos de producto |
  | `brand-assets` | público lectura, escritura admin | logos de marcas |
  | `site-assets` | público lectura, escritura admin | logo Luke derivado, banners |
- **Carga:** desde el panel admin vía Server Action con Service Role / policy de storage para staff; validar tipo (jpg/png/webp) y tamaño (p. ej. ≤ 5 MB).
- **Optimización:** `next/image` + transformaciones de Supabase (`?width=…&format=webp`); generar miniaturas al subir.
- **Nombres:** `products/{product_id}/{uuid}.webp` (evita colisiones y facilita limpieza).
- **Logo:** el JPEG original se **copia** a `public/brand/` y se derivan versiones optimizadas (ver `06`). No se sobrescribe el original.

---

## 9. Variables de entorno

`.env.local` (nunca versionado) — plantilla:

```bash
# Públicas (expuestas al navegador)
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxx

# Privadas (SOLO servidor — nunca NEXT_PUBLIC)
SUPABASE_SERVICE_ROLE_KEY=xxxx

# Sitio
NEXT_PUBLIC_SITE_URL=https://petshopluke.com
NEXT_PUBLIC_WHATSAPP_NUMBER=54911xxxxxxx   # número de contacto de la tienda

# Protecciones del formulario
TURNSTILE_SECRET_KEY=xxxx                  # opcional (CAPTCHA)
NEXT_PUBLIC_TURNSTILE_SITE_KEY=xxxx

# Revalidación (opcional)
REVALIDATE_SECRET=xxxx
```

**Reglas:**
- `SUPABASE_SERVICE_ROLE_KEY` **jamás** con prefijo `NEXT_PUBLIC_` ni en componentes cliente.
- Validar presencia de variables al iniciar (`env.ts` con Zod).
- En Vercel se cargan por entorno (Production / Preview / Development).

---

## 10. Despliegue (Vercel + Supabase)

- **Repositorio** en GitHub; **Vercel** conectado con deploy automático por push.
- **Entornos:** Production (`main`), Preview (PRs), Development (local).
- **Supabase:** proyecto separado por entorno (dev/prod) o al menos esquema aislado. Migraciones aplicadas con Supabase CLI en CI.
- **Dominio:** DNS en Vercel; HTTPS automático.
- **CI recomendada:** lint + typecheck + build en PR (GitHub Actions / Vercel checks).
- **Observabilidad:** Vercel Analytics + logs; Supabase logs/advisor; Sentry opcional en Fase posterior.
- **Backups:** Supabase backups automáticos (plan) + export periódico.

---

## 11. Estructura de carpetas propuesta (Next.js App Router)

```
PetShopLuke/
├── docs/                          # documentación (esta fase)
├── public/
│   └── brand/                     # logo derivado, favicons (Fase 2)
├── src/
│   ├── app/
│   │   ├── (shop)/                # tienda pública
│   │   │   ├── page.tsx           # Inicio
│   │   │   ├── catalogo/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── perros/page.tsx
│   │   │   │   └── gatos/page.tsx
│   │   │   ├── producto/[slug]/page.tsx
│   │   │   ├── carrito/page.tsx
│   │   │   ├── pedido/
│   │   │   │   ├── datos/page.tsx
│   │   │   │   └── [orderNumber]/confirmacion/page.tsx
│   │   │   └── contacto/page.tsx
│   │   ├── (auth)/login/page.tsx
│   │   ├── (admin)/admin/
│   │   │   ├── page.tsx           # Dashboard
│   │   │   ├── pedidos/…
│   │   │   ├── clientes/…
│   │   │   ├── productos/…
│   │   │   ├── proveedores/…
│   │   │   ├── usuarios/…
│   │   │   └── configuracion/…
│   │   ├── api/                    # Route Handlers (webhooks, health, revalidate)
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                    # Button, Input, Badge, Modal (design system)
│   │   ├── shop/                  # ProductCard, CartDrawer, CatalogFilters
│   │   └── admin/                 # DataTable, OrderStatusBadge, PriceEditor
│   ├── modules/                   # bounded contexts (lógica de negocio)
│   │   ├── catalog/               # products, categories, brands
│   │   │   ├── server/            # servicios + repositorios
│   │   │   ├── components/
│   │   │   ├── schemas/           # Zod
│   │   │   └── types/
│   │   ├── orders/                # orders, order_items, checkout
│   │   ├── customers/             # identificación por teléfono
│   │   ├── suppliers/             # proveedores, supplier_products
│   │   ├── staff/                 # profiles, roles, auth helpers
│   │   └── shared/                # utilidades de dominio (dinero, teléfono)
│   ├── lib/
│   │   ├── supabase/              # client.ts, server.ts, admin.ts, middleware.ts
│   │   ├── whatsapp/              # construcción de deep link
│   │   ├── money/                 # formateo ARS
│   │   ├── phone/                 # normalización E.164
│   │   └── env.ts                 # validación de variables
│   ├── config/                    # site.ts, nav.ts, constants.ts, permissions.ts
│   ├── database/
│   │   ├── types.ts               # generado por Supabase CLI
│   │   └── supabase/              # config local opcional
│   ├── hooks/                     # useCart, useMediaQuery
│   ├── stores/                    # cart store (context)
│   └── styles/                    # tokens.css
├── supabase/
│   └── migrations/                # SQL versionado (Fase 2+)
├── middleware.ts                  # guard de /admin
├── tailwind.config.ts
├── next.config.ts
├── tsconfig.json
├── .env.example
└── package.json
```

### 11.1 Ubicación definitiva del logo

- **Original (intocable):** permanece en la raíz `PetShopLuke/logopetshopluke.jpeg` durante toda la Fase 1.
- **Fase 2:** **copiar** (no mover) a:
  - `public/brand/logo-petshop-luke.jpeg` → uso directo en UI.
  - Derivar `logo-petshop-luke.webp`, `favicon.ico`, `apple-touch-icon.png` y (si se vectoriza) `logo.svg`.
  - Versionar la fuente en `brand-assets` de Storage si se desea.
- El original se conserva como master; nunca se sobrescribe.

---

## 12. Decisiones de arquitectura (ADR resumidos)

| # | Decisión | Alternativas descartadas | Motivo |
|---|----------|--------------------------|--------|
| A1 | Next.js App Router + RSC | Pages Router / SPA | SEO, performance, server-side seguro |
| A2 | Server Actions para mutaciones | API REST propia | menos boilerplate, tipado end-to-end |
| A3 | Supabase (PG + Auth + Storage) | DB propia + auth propio | velocidad, RLS, menos mantenimiento |
| A4 | Pedidos escritos por servidor (Service Role) | insert anónimo directo | evita exponer/leer datos ajenos |
| A5 | Número de pedido por secuencia en DB | `count()+1` en app | concurrencia y unicidad |
| A6 | Carrito en Context + localStorage | estado en DB | cliente sin cuenta, simple |
| A7 | Validación con Zod | validación manual | estándar, reutilizable server/client |
| A8 | Tipos DB autogenerados | tipos manuales | evita drift con el esquema |

→ Continuar con `04-modelo-base-datos.md`.
