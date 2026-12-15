# PetShop Luke

Tienda online de alimentos para perros y gatos. Pedidos sin registro, atención por WhatsApp y panel de gestión para vendedores/administradores.

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · Supabase (Postgres, Auth, Storage) · Vercel.

> Estado actual: **Fase 2 — Fundaciones**. Identidad visual, sistema de diseño, base técnica, esquema de base de datos con RLS, auth de staff y shell de tienda/admin. Las features de negocio (catálogo completo, checkout, panel de pedidos) llegan en fases siguientes.

La documentación de arquitectura e identidad está en [`/docs`](./docs).

---

## Requisitos

- Node.js ≥ 20 (probado con 24)
- npm 10+
- Docker Desktop (para Supabase local) — opcional si usás un proyecto alojado
- Supabase CLI

## 1. Instalar dependencias

```bash
npm install
```

## 2. Configurar variables de entorno

```bash
cp .env.example .env.local   # Windows: Copy-Item .env.example .env.local
```

Completá en `.env.local`:

| Variable | Descripción |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública (anon) |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave privada — **solo servidor, nunca commitear** |
| `NEXT_PUBLIC_SITE_URL` | URL del sitio (ej. `http://localhost:3000`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Número de contacto en formato internacional (ej. `54911...`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Solo para el script de creación de admin |

## 3. Base de datos

### Opción A — Supabase local (Docker)

```bash
supabase start          # levanta el stack y aplica migraciones + seed (requiere Docker Desktop abierto)
supabase db reset       # opcional: recrea la base desde cero (migraciones + seed)
```

> Este proyecto usa puertos propios para no chocar con otros proyectos Supabase locales:
> **API 54421**, **DB 54422** y **Studio 54423** (ver `supabase/config.toml`). El stack
> ya arranca aplicando migraciones + seed.

Obtené las claves y completá `.env.local`:

```bash
supabase status -o env   # imprime API_URL, ANON_KEY y SERVICE_ROLE_KEY
```

Luego regenerá los tipos (el script reinyecta los alias de conveniencia):

```bash
npm run db:types
```

### Opción B — Supabase alojado

```bash
supabase link --project-ref <tu-project-ref>
supabase db push                       # aplica las migraciones
```

El **seed** (`supabase/seed.sql`) no se aplica en remoto con `db push`: ejecutá su contenido
en el SQL Editor del dashboard (o con `psql`).

Generá los tipos del proyecto remoto:

```bash
supabase gen types typescript --project-id <tu-project-ref> --schema public > src/database/types.ts
```

## 4. Crear el administrador

Con `.env.local` cargado (incluye `ADMIN_EMAIL` / `ADMIN_PASSWORD`):

```bash
npm run admin:create
```

Esto crea el usuario en Supabase Auth y le asigna el rol `admin` en `profiles`.

## 5. Desarrollo

```bash
npm run dev
```

- Tienda: http://localhost:3000
- Login del equipo: http://localhost:3000/login
- Panel: http://localhost:3000/admin

## Scripts

| Script | Acción |
|--------|--------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servidor de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Chequeo de tipos (`tsc --noEmit`) |
| `npm run format` | Prettier |
| `npm run db:types` | Genera tipos TS desde Supabase local |
| `npm run admin:create` | Crea/actualiza el admin |

## Estructura (resumen)

```
src/
├── app/
│   ├── (shop)/        # tienda pública (home, catálogo, contacto)
│   ├── (auth)/        # login
│   ├── (admin)/admin/ # panel protegido
│   └── layout.tsx     # layout raíz + fuentes + metadata
├── components/        # ui/, shop/, brand/
├── modules/           # lógica de negocio por contexto (catalog, orders, staff)
├── lib/               # supabase/, env, money, whatsapp, cn
├── database/          # types.ts (Database)
└── styles (globals)   # tokens de diseño
supabase/
├── migrations/        # esquema versionado + RLS
└── seed.sql           # datos iniciales
public/brand/          # logo derivado (no sobrescribe el original)
```

## Seguridad (resumen)

- El rol `anon` **no** puede leer `orders`, `order_items` ni `customers` (RLS).
- Los pedidos se crean **solo del lado del servidor** con Service Role / RPC `create_order`.
- `SUPABASE_SERVICE_ROLE_KEY` nunca se expone al cliente.
- Seguimiento de pedido requiere **número + teléfono** (`get_order_by_number`).

Detalle completo en [`docs/05-flujo-funcional.md`](./docs/05-flujo-funcional.md) y [`docs/07-fase2-implementacion.md`](./docs/07-fase2-implementacion.md).
