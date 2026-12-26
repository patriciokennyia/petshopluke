# Avances PetShop Luke

## Contexto general
Tienda online de alimentos para perros y gatos (PetShop Luke). Stack: Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS + Supabase (Postgres/Auth/Storage). Pedidos sin registro, confirmación por WhatsApp y panel de gestión para staff/admin. Documentación base en `docs/`.

## Sesión: snapshot inicial del estado del proyecto (2026-12-12)

### 1. Base técnica y diseño (Fase 2)
- **Objetivo**: Dejar fundaciones del proyecto (scaffold, identidad, DB, auth base).
- **Cambios**:
  - Scaffold Next.js 15 + TS strict + Tailwind + ESLint/Prettier (`package.json`, `tsconfig.json`, `tailwind.config.ts`, `src/app/globals.css`).
  - Sistema de UI en `src/components/ui` (`button`, `input`, `textarea`, `label`, `badge`, `card`, `container`, `spinner`) y branding en `src/components/brand/logo.tsx`.
  - Tokens/identidad de `docs/02-identidad-visual.md` aplicados (paleta marrones/verdes, Poppins + Inter vía `next/font` en `src/app/layout.tsx`).
  - Clientes Supabase: browser/server/middleware/admin (`src/lib/supabase/*.ts`) y validación de env con Zod (`src/lib/env.ts`).
  - Activos de marca en `public/brand/` (derivados del logo original; original `logopetshopluke.jpeg` conservado en raíz).
- **Verificado**: Según `docs/07-fase2-implementacion.md` y verificación local actual: `npm run typecheck` y `npm run lint` pasan; build previo documentado OK.

### 2. Modelo de datos y seguridad (Supabase)
- **Objetivo**: Esquema versionado con RLS y funciones de negocio.
- **Cambios**:
  - Migraciones en `supabase/migrations/` (extensiones/ENUMs, `profiles` + triggers `handle_new_user`/roles, catálogo, proveedores, clientes, pedidos + secuencia `PL-000001`, auditoría, RPCs, RLS).
  - RPCs clave: `create_order` (solo service role, crea customer/order/items) y `get_order_by_number` (seguimiento por número + teléfono) en `0008_functions.sql`.
  - Seed en `supabase/seed.sql` (categorías Perros/Gatos, marca demo y productos de ejemplo).
  - Tipos en `src/database/types.ts`; scripts `npm run db:types` y `npm run admin:create`.
- **Pendiente**: Validación live con Supabase local/Docker (`supabase start`, `supabase db reset`) y checklist manual de RLS (anon no lee `orders/customers`, `create_order` devuelve `PL-000001`, tracking exige teléfono correcto, permisos staff/admin). Docker no estaba activo en la verificación documentada.

### 3. Tienda pública (Fases 3-4 parcial/implementada)
- **Objetivo**: Catálogo navegable + carrito/checkout + seguimiento.
- **Cambios**:
  - Layout shop (`src/app/(shop)/layout.tsx`) con header/footer (`src/components/shop/site-header.tsx`, `site-footer.tsx`).
  - Home (`src/app/(shop)/page.tsx`) con destacados desde Supabase (fallback).
  - Catálogo con filtros/paginación/facetas (`src/app/(shop)/catalogo/page.tsx`, `src/components/shop/catalog-view.tsx`, `src/modules/catalog/*`), páginas `/perros` y `/gatos`.
  - Detalle de producto por slug (`src/app/(shop)/producto/[slug]/page.tsx`) con metadata/JSON-LD, precio visible/consultar, relacionados y CTA WhatsApp/carrito.
  - Carrito (Context + localStorage) (`src/modules/cart/cart-context.tsx`, `src/components/shop/cart-button.tsx`, `add-to-cart-button.tsx`).
  - Checkout por Server Action (`src/app/(shop)/carrito/actions.ts`) que valida con Zod, normaliza teléfono y llama `create_order` vía admin client; genera link de WhatsApp con resumen.
  - Seguimiento de pedido por número + teléfono (`src/app/(shop)/seguimiento/*`, `src/modules/orders/server/track.ts` -> RPC `get_order_by_number`).
  - SEO técnico: `src/app/sitemap.ts`, `src/app/robots.ts`, metadata por página.
- **Verificado**: Rutas principales existen y compilan en estructura actual; `typecheck`/`lint` OK en esta sesión.
- **Pendiente**: QA end-to-end del flujo de compra contra Supabase real (crear pedido, idempotencia/doble submit, seguimiento, WhatsApp), estados vacíos/error adicionales y revisión responsive/a11y/Lighthouse.

### 4. Panel admin/staff
- **Objetivo**: Operación interna básica.
- **Cambios**:
  - Auth/login (`src/app/(auth)/login/*`, `src/modules/staff/server/auth.ts`) y guard de `/admin` (`src/middleware.ts`, layout admin).
  - Secciones admin: dashboard, pedidos (lista/detalle), clientes (lista/detalle), productos (lista/nuevo/editar/categorías), proveedores (lista/nuevo/editar), usuarios (lista/nuevo/editar) bajo `src/app/(admin)/admin/*`.
  - Módulos server/actions/queries para catálogo, pedidos, clientes, proveedores y staff (`src/modules/*/server/*`).
  - Formularios/admin UI (`src/components/admin/*`).
- **Pendiente**: Completar/validar flujos de Fase 5-6 según plan (cambio de estado con historial visible, carga de costos/precios por ítem, notas internas, métricas reales, gestión completa de usuarios/roles/configuración) y pruebas de permisos por rol.

### 5. Observaciones y pendientes generales
- **Observaciones**:
  - El repo no es un repositorio Git (`git status` no aplica).
  - Existen artefactos locales (`.next/`, `node_modules/`, `.env.local`, `tsconfig.tsbuildinfo`); `.gitignore` presente.
  - `next lint` muestra aviso de deprecación (migrar a ESLint CLI en futuro).
- **Pendiente / próximos pasos**:
  - Levantar Supabase local y ejecutar checklist RLS/migraciones/seed.
  - Crear `avances.md` (este archivo) mantenido por sesión.
  - Revisar Fase 7: rate limiting/CSP/headers, observabilidad, backups, analítica, QA E2E y contenido real.
  - Confirmar con el usuario la prioridad: validación Supabase/RLS, completar panel vendedor/admin, o pulido UI/bugs.

## Sesión: validación Supabase local + RLS/flujo (2026-12-12)

### 1. Entorno local
- **Objetivo**: Levantar Supabase local y validar migraciones/seed/RLS.
- **Cambios/acciones**:
  - Docker activo (Engine 29.5.3). supabase status confirmó stack local corriendo (API http://127.0.0.1:54421).
  - supabase db reset --yes ejecutado: migraciones 20260101000001..20260101000010 aplicadas y supabase/seed.sql cargado OK.
- **Verificado**:
  - Smoke test con @supabase/supabase-js contra stack local:
    - orders/customers con clave anon: [] sin error (RLS sin filas visibles para anon) OK.
    - pc create_order con anon: error 42501 permission denied for function create_order OK.
    - pc create_order con service_role: creó pedido PL-000001 OK.
    - pc get_order_by_number con teléfono incorrecto: 
ull OK.
    - pc get_order_by_number con número+teléfono correctos: devuelve pedido (pending, 1 ítem) OK.
    - Lectura pública de categories con anon: OK.
- **Pendiente**:
  - QA E2E UI (checkout web -> WhatsApp link, seguimiento desde /seguimiento) con app apuntando al Supabase local.
  - Revisar/ejecutar checklist manual de permisos staff/admin (login + CRUD según rol).
  - Continuar Fase 5/6 o pulido Fase 7 según prioridad.

## Sesión: QA local + fixes de pedidos + preparación de demo en Vercel (2026-12-13)

### 1. Entorno local levantado
- **Objetivo**: Dejar app + Supabase local corriendo para QA real.
- **Cambios/acciones**:
  - Docker Desktop abierto; `supabase start` con stack local corriendo (API `http://127.0.0.1:54421`).
  - `.env.local` ya apuntaba al Supabase local (URL/keys/WhatsApp/admin). Dev server en `http://localhost:3000`.
  - Verificado: `/`, `/catalogo`, `/perros`, `/gatos`, `/seguimiento`, `/login` responden 200.
- **Incidente**: dos `next dev` corriendo a la vez (3000 y 3001) escribiendo en el mismo `.next` corrompieron el CSS del carrito. **Fix**: cerrar ambos procesos (`taskkill /T /F`), borrar `.next` y levantar un único server en 3000.

### 2. Bug: pedidos sin precio ni total (Fase 5)
- **Problema**: al confirmar compra, `create_order` insertaba `order_items` sin `unit_price` y nunca calculaba `subtotal/total` del pedido (quedaban NULL). Reproducido con `PL-000002`.
- **Fix**: nueva migración `supabase/migrations/20260101000011_fix_order_pricing.sql` que reescribe `public.create_order` para:
  - Guardar `unit_price` desde `products.default_price` cuando `is_price_visible = true` (y marcar `price_confirmed`).
  - Calcular `subtotal`/`total = sum(line_total)` solo si TODOS los ítems tienen precio; si alguno es "a cotizar", dejan NULL (misma regla que `updateOrderPricingAction` del admin).
- **Verificado**: pedido de prueba dio `unit_price 35000`, `line_total 70000`, `total 70000`; pedido de prueba eliminado luego. `typecheck`/`lint` OK.

### 3. Feature: estado "Enviado" + tildes rápidos en pedidos del admin
- **Objetivo**: En el panel privado, marcar rápido "Revisado"/"Enviado" por pedido y agregar estado "Enviado".
- **Cambios**:
  - Migración `supabase/migrations/20260101000012_add_shipped_status.sql`: agrega `'shipped'` a `public.order_status` (`BEFORE 'delivered'`).
  - Regenerados tipos (`npm run db:types`); `src/database/types.ts` ya incluye `shipped`.
  - `src/modules/orders/status.ts`: `shipped` en `ORDER_STATUSES`, label "Enviado", badge `olive`.
  - `src/app/(admin)/admin/pedidos/page.tsx`: nueva columna **Marcar** con botones `QuickStatusButton` ("Revisado" → `in_review`, "Enviado" → `shipped`) que usan `updateOrderStatusAction`; se muestran "tildados" (verde) cuando el hito ya se alcanzó; ocultos para pedidos cancelados.
  - `src/app/(admin)/admin/page.tsx`: `STATUS_DOT.shipped` y suma de `shipped` en "in progress".
  - El historial de estados se registra solo por el trigger `trg_orders_log_status` (audit).
  - **Decisión**: se descartó listar TODOS los pedidos en `/seguimiento` (pública) por privacidad; la vista de todos los pedidos es el panel privado `/admin/pedidos`.
- **Verificado**: `enum_range(order_status)` = `{pending,in_review,price_quoted,confirmed,preparing,shipped,delivered,cancelled}`; `typecheck`/`lint` OK; `/admin/pedidos` responde 307 (redirige a login sin sesión, compila).

### 4. Usuario admin creado (local)
- No existía ningún usuario en Auth. Ejecutado `npm run admin:create` (usa `.env.local`).
- Resultado: `admin@petshopluke.local` / `LukeAdmin2026` con `profiles.role = 'admin'`.

### 5. Verificación build de producción
- `npm run build` **OK** (Next.js 15.5.29), 9 páginas estáticas generadas, sin errores. Listo para Vercel a nivel de código.

### 6. Análisis para publicar demo en Vercel (acordado: levantar mañana paso a paso)
- **Bloqueo principal**: todo apunta al Supabase **local** (`127.0.0.1`); Vercel no puede acceder. Se necesita Supabase en la nube.
- **Checklist pendiente para Vercel**:
  1. Crear proyecto Supabase cloud (free) → `supabase link --project-ref <REF>` + `supabase db push` (sube migraciones 0001..0012 y bucket `product-images`).
  2. Cargar `supabase/seed.sql` en el SQL Editor del cloud (datos demo: categorías/marca/productos).
  3. Crear admin en cloud: `npm run admin:create` apuntando a la nube o crear usuario en el panel + `profiles.role='admin'`.
  4. En Vercel (Settings → Env Vars): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL` (=`https://tu-demo.vercel.app`), `NEXT_PUBLIC_WHATSAPP_NUMBER`, `REVALIDATE_SECRET` (opcional).
  5. Git: el repo **aún no tiene commits** (todo untracked). Crear primer commit y subir a GitHub; luego importar el repo en Vercel (detecta Next.js).
- **Ya listo**: `next.config.mjs` permite imágenes `**.supabase.co/storage/v1/object/public/**`; sin `localhost` hardcodeado (salvo fallback en `src/lib/env.ts`); `.env.local` en `.gitignore`; `build` OK.
- **Recomendado no bloqueante**: rate limiting en checkout (Fase 7), imágenes reales de productos en el bucket, aclarar que la demo no envía mails ni cobra (todo por WhatsApp).

### 7. Observaciones
- `next lint` sigue mostrando aviso de deprecación (migrar a ESLint CLI en el futuro).
- Repo Git iniciado pero sin commits todavía (todo el árbol untracked).

### Pendiente / próximos pasos
- **Mañana**: guiar paso a paso creación del Supabase cloud + `db push` + seed + admin, luego commit inicial + deploy en Vercel con env vars.
- QA E2E final del flujo de compra contra cloud (checkout → total → WhatsApp → seguimiento por número+teléfono).
- Fase 7: rate limiting/CSP/headers, observabilidad, backups, analítica, contenido real.

## Sesión: commit/push y snapshot Git (2026-12-19)

### 1. Estado Git al retomar tras apagado de PC
- **Objetivo**: Confirmar si quedaba algo por commitear/pushear y registrarlo antes de apagar la PC.
- **Cambios/acciones**:
  - `git status` limpio (sin cambios sin commitear) y `main` alineado con `origin/main`: **no había nada que commitear ni pushear**, el push ya estaba hecho.
  - Remoto `origin` apunta al repo GitHub `patriciokennyia/petshopluke` (la URL del remote incluye credenciales; no copiarlas en este archivo ni en logs).
  - Historial actual (4 commits): `fb545b7` inicial (Next.js + Supabase), `1999feb` favicon/OG con logo nuevo, `ebab719` login demo admin + borrado de productos, `509aed1` validación de env vars individuales + logo nuevo en el header.
- **Verificado**: `git status -sb` → `## main...origin/main`; `git branch -vv` → `main 509aed1 [origin/main]` (sin commits locales adelantados ni retrasados).
- **Pendiente**: Ninguno en Git. Las notas de sesiones anteriores que decían "repo sin commits" quedaron desactualizadas; este registro es el estado vigente. El contexto conversacional previo se perdió al apagar la PC.

## Sesión: diagnóstico de deploy en Vercel y conexión Supabase (2026-12-19)

### 1. Estado actual de Vercel
- **Objetivo**: Determinar si se podía subir el proyecto a Vercel y dejarlo conectado a Supabase para poder loguearse.
- **Verificado**:
  - Vercel CLI 54.6.1 (Node 24.12.0) instalada, pero `vercel whoami` → `Error: No existing credentials found. Please run vercel login or pass "--token"`.
  - No existe `.vercel/` ni `vercel.json` en el project root: **no hay proyecto de Vercel linkeado ni deploy alguno**.
  - No hay variables de entorno `VERCEL_*` en el entorno del sistema.
- **Conclusión**: No se puede guardar/subir nada en Vercel desde esta sesión; falta login interactivo.

### 2. Estado actual de Supabase
- **Objetivo**: Confirmar si la app podría hablar con Supabase desde Vercel.
- **Verificado**:
  - `.env.local` tiene `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SITE_URL` apuntando a **local** (`127.0.0.1`), no a un proyecto cloud.
  - `supabase status` falla: Docker Desktop no está corriendo (`open //./pipe/dockerDesktopLinuxEngine: El sistema no puede encontrar el archivo especificado`).
  - `supabase projects list` terminó en timeout de red (PostHog) sin listar proyectos; no se confirmó proyecto cloud.
  - `supabase/config.toml`: `project_id = "PetShopLuke"`, `api_url = "http://127.0.0.1"` (config local).
- **Conclusión**: Hoy no hay Supabase accesible ni local (Docker apagado) ni cloud confirmado. Aunque Vercel existiera, no podría conectarse a `127.0.0.1`.

### 3. Login demo
- **Verificado**: `src/modules/staff/demo-credentials.ts` define `luke` / `1234` (`luke@petshopluke.local`).
- **Conclusión**: El login demo requiere un Supabase activo con ese usuario; sin stack local/cloud no se puede loguear.

### 4. Pendiente para la próxima sesión (acordado hacer después)
- `supabase login` y `vercel login` (abren navegador: requieren acción del usuario).
- Crear proyecto Supabase cloud, `supabase link --project-ref <REF>`, `supabase db push`, cargar `supabase/seed.sql` y crear admin.
- Configurar env vars en Vercel (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `REVALIDATE_SECRET`).
- Importar el repo en Vercel / `vercel deploy`, verificar login demo `luke` / `1234` y QA E2E (checkout → WhatsApp → seguimiento).
- Actualizar este archivo al finalizar.

## Sesión: link Supabase cloud + deploy Vercel (2026-12-26)

### 1. Supabase cloud (proyecto existente del usuario)
- **Objetivo**: Linkear y verificar el proyecto cloud `petshopluke` (ref `zoaipkzounxtxnzwyjpx`, región East US North Virginia, org `mqgekrfuptdifdokvvmb`) en la otra cuenta de Supabase a la que accedió el usuario con `supabase login`.
- **Acciones/verificado**:
  - `supabase link --project-ref zoaipkzounxtxnzwyjpx --yes` OK (previamente se borró `supabase/.temp` por un error `AlreadyExists` del CLI en Windows).
  - `supabase db push --dry-run --yes` → "Remote database is up to date" (migraciones ya aplicadas). Seed ya cargado: 2 categorías, 1 marca, 6 productos; bucket `product-images`; admin `admin@petshopluke.local` (`role=admin`).
  - RLS smoke: anon lee `categories` (2 filas), anon sobre `orders` → `permission denied`.
  - `.env.local` actualizado con URL/anon/service_role del cloud (archivo gitignored; se conservaron WhatsApp `5491160031459`, `NEXT_PUBLIC_SITE_URL`, `REVALIDATE_SECRET` y `ADMIN_*`).
  - Usuario demo pre-creado/verificado: `luke@petshopluke.local` / `Luke1234` (`role=admin`, `is_active=true`), login anon OK.
- **Verificado local**: `npm run typecheck`, `npm run lint` y `npm run build` OK apuntando al cloud.

### 2. Vercel
- **Acciones**:
  - Proyecto Vercel `petshopluke` ya existía (`prj_ZtXepAnzyfKw8BkrS2Nx4cpwi7fE`, team `team_WKUL9YWQdoEpFSpiRLkKgHsT`, dominio `petshopluke.vercel.app`, sin repo Git linkeado).
  - Token provisto por el usuario era **team-scoped**; Vercel CLI 54.6.1 fallaba con `User not found` en `/v2/user`. Se actualizó CLI a `vercel@latest` (69.10.0) y se usó `--scope team_WKUL9YWQdoEpFSpiRLkKgHsT` y la REST API para configurar variables.
  - `.vercel/project.json` linkeado al proyecto. Las 6 env vars quedaron en `production`, `preview` y `development`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL=https://petshopluke.vercel.app`, `NEXT_PUBLIC_WHATSAPP_NUMBER=5491160031459`, `REVALIDATE_SECRET`.
  - Deploy a producción: `vercel deploy --prod --yes --scope team_WKUL9YWQdoEpFSpiRLkKgHsT` → **READY**, https://petshopluke.vercel.app.
- **Verificado**: `/`, `/catalogo`, `/perros`, `/gatos`, `/seguimiento`, `/login` → 200; `/admin/pedidos` → 307 (redirect a login); `/catalogo` renderiza productos desde cloud y sin referencias a `127.0.0.1`.
- **Pendiente**: QA E2E en la URL pública (login demo `luke`/`1234`, checkout → WhatsApp → seguimiento por número+teléfono) y, si se desea, linkear el repo GitHub para deploys automáticos y Fase 7 (rate limiting/headers/observabilidad).
