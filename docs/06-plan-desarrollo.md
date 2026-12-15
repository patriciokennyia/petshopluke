# 06 — Plan de desarrollo

> Hoja de ruta posterior a la Fase 1. Define fases, tareas, criterios de aceptación, testing y riesgos.
> La Fase 1 cierra con la documentación completa; **no** se implementó código.

---

## 0. Resumen de la Fase 1 (cerrada)

| Entregable | Estado |
|------------|--------|
| `01-analisis-proyecto.md` | ✅ |
| `02-identidad-visual.md` | ✅ |
| `03-arquitectura-tecnica.md` | ✅ |
| `04-modelo-base-datos.md` | ✅ |
| `05-flujo-funcional.md` | ✅ |
| `06-plan-desarrollo.md` | ✅ |

**Decisiones cerradas:** stack Next.js + Supabase + Vercel; paleta marrones (marca) + verdes (sistema) + neutros; modelo de 11 tablas; pedidos creados en servidor; identificación por teléfono; `PL-000001` por secuencia.

---

## 1. Fase 2 — Fundaciones del proyecto (siguiente)

**Objetivo:** proyecto funcionando con identidad, base técnica y base de datos lista. Sin features de negocio todavía.

### Tareas
1. **Scaffold Next.js**
   - `create-next-app` (App Router, TypeScript, Tailwind, ESLint).
   - Estructura de carpetas de `03` §11.
   - `tsconfig` strict, alias `@/*`.
2. **Sistema de diseño**
   - Tokens de color/tipografía (CSS vars + `tailwind.config`).
   - `next/font` (Poppins + Inter).
   - Componentes base en `components/ui` (Button, Input, Badge, Container, etc.).
3. **Activos de marca**
   - Copiar (no mover) `logopetshopluke.jpeg` → `public/brand/`.
   - Derivar WebP + favicon + apple-touch-icon.
   - Lockup/wordmark "PetShop Luke".
   - (Solicitar/vectorizar SVG y versión transparente).
4. **Configuración de Supabase**
   - Crear proyecto(s) dev/prod.
   - `.env.example` + validación de env con Zod.
   - Clientes `@supabase/ssr` (browser/server) y Service Role (server-only).
   - Supabase CLI + `supabase gen types typescript`.
5. **Migraciones iniciales**
   - ENUMs, tablas, FKs, índices, triggers, funciones (`04`).
   - Habilitar RLS + políticas base (`05` §6.7).
   - Seed de datos: categorías (Perros/Gatos), 3 tiers por especie, 1 admin.
6. **Auth + middleware**
   - `/login`, sesión SSR, guard `/admin/**`.
   - Trigger `handle_new_user` → `profiles`.
7. **CI/CD**
   - Repo GitHub, deploy Vercel, checks de build/lint/typecheck.
   - README de setup.

### Criterios de aceptación (Fase 2)
- `npm run build`, `lint` y `typecheck` pasan sin errores.
- El catálogo lee de Supabase (datos seed) y se ve con la identidad aplicada.
- `/admin` redirige a `/login` sin sesión; login funciona con admin seed.
- Migraciones reproducibles desde cero; RLS activo.
- Logo derivado visible; original intacto en la raíz.

---

## 2. Fase 3 — Tienda pública (catálogo)

**Objetivo:** navegación y catálogo completos (sin checkout todavía).

### Tareas
- Layout público (header, footer, nav mobile-first).
- Home: hero, destacados, categorías, propuesta de valor.
- Catálogo con filtros (especie, categoría, marca, tier) + paginación.
- Páginas Perros / Gatos.
- Detalle de producto (imagen, presentación, precio/"Consultar", CTA).
- SEO: metadata, Open Graph, `sitemap.ts`, `robots.ts`, JSON-LD.
- Búsqueda (full-text) opcional.
- Estados de carga/vacío/error.

### Aceptación
- Navegación completa en móvil y desktop; Lighthouse ≥ 90 en performance/SEO/a11y.
- Precio visible u oculto según `is_price_visible`; "Consultar" cuando corresponda.
- Responsive y accesible (AA).

---

## 3. Fase 4 — Carrito y checkout (flujo de pedido)

**Objetivo:** crear pedidos reales y abrir WhatsApp.

### Tareas
- Carrito (Context + `localStorage`): agregar/quitar/cantidad, total.
- Página Carrito + barra sticky móvil.
- Formulario de datos (Zod + react-hook-form): nombre, teléfono, email opcional, zona, dirección, notas; honeypot/CAPTCHA.
- Server Action `createOrder` → RPC `create_order` (upsert customer + order + items + número).
- Confirmación con `PL-000001` + botón WhatsApp (resumen prellenado).
- Seguimiento de pedido (nro + teléfono) vía RPC seguro.
- Rate limiting e idempotencia.

### Aceptación
- Pedido se guarda correctamente; `order_number` secuencial y único.
- WhatsApp abre con resumen sin datos ajenos.
- Pedido duplicado por doble clic evitado.
- Un visitante **no** puede leer pedidos ajenos (test de RLS).

---

## 4. Fase 5 — Panel de vendedor

**Objetivo:** operar el negocio (pedidos, clientes, precios).

### Tareas
- Dashboard con métricas y pedidos recientes.
- Lista/filtro de pedidos por estado/fecha/zona.
- Detalle de pedido: ítems, snapshots, carga de `unit_cost`/`unit_price`, cálculo de totales.
- Cambio de estado + historial (`order_status_history`).
- Notas internas (`internal_notes`).
- Clientes: lista, búsqueda por teléfono, historial.
- Botón WhatsApp con plantilla de precio.

### Aceptación
- Vendedor completa el ciclo `pending → delivered` sin tocar SQL.
- Totales correctos; auditoría de estados visible.
- Acceso solo para staff (vendedor/admin).

---

## 5. Fase 6 — Administración (catálogo y usuarios)

**Objetivo:** gestión completa por administrador.

### Tareas
- ABM productos (imágenes a Storage, precios ref., disponibilidad, SEO, activo/destacado).
- ABM categorías (jerarquía) y marcas.
- ABM proveedores + `supplier_products` (costos, disponibilidad, preferido).
- Gestión de usuarios/roles (vendedor/admin, activar/desactivar).
- Configuración general (WhatsApp, zonas, moneda).
- Estadísticas/ventas básicas.

### Aceptación
- Admin gestiona todo sin acceso a la DB directamente.
- Permisos por rol respetados (RLS + server).
- Imágenes subidas optimizadas y servidas por CDN.

---

## 6. Fase 7 — Endurecimiento y lanzamiento

### Tareas
- Seguridad: revisión de RLS, CSP/headers, rate limits, revisión de PII.
- Observabilidad (logs, Sentry opcional), backups y plan de recuperación.
- Performance (imágenes, caching, ISR), auditoría Lighthouse.
- SEO final, analítica (Vercel Analytics / GA opcional).
- QA end-to-end, pruebas de usuario, contenido real de productos.
- Documentación operativa (runbook) y capacitación del vendedor.

### Aceptación
- Checklist de seguridad aprobado.
- Flujo de compra probado punta a punta en producción.
- Backups y monitoreo activos.

---

## 7. Estrategia de testing (transversal)

| Nivel | Herramienta sugerida | Cobertura |
|-------|----------------------|-----------|
| Unitario | Vitest | utilidades (dinero, teléfono), validaciones Zod, cálculo de totales |
| Componentes | Testing Library | componentes UI críticos (carrito, form) |
| Integración | Vitest + Supabase local | Server Actions / RPC `create_order`, RLS |
| E2E | Playwright | flujo compra completo + panel vendedor |
| Seguridad | tests de RLS | `anon` no lee `orders/customers`; roles correctos |
| A11y | axe | páginas públicas y panel |

**Casos obligatorios:** numeración `PL-000001` secuencial, idempotencia de pedido, snapshot histórico de precio/costo, anti-fuga entre clientes, permisos vendedor vs admin.

---

## 8. Riesgos y mitigaciones

| Riesgo | Prob. | Impacto | Mitigación |
|--------|-------|---------|------------|
| Logo sin vector/transparencia | Media | Medio | Vectorizar y derivar PNG en Fase 2 |
| Precios manuales ⇒ fricción operativa | Alta | Alto | Panel ágil, plantillas WA, `supplier_products` |
| Fuga de PII/pedidos | Baja | Crítico | RLS estricta + server-side + tests de seguridad |
| Exposición de Service Role | Baja | Crítico | Solo servidor, revisión de env, CI checks |
| Duplicidad de pedidos | Media | Medio | idempotency key + disable + rate limit |
| Disponibilidad sin stock | Alta | Medio | Mostrar "Consultar"/`on_request`, comunicación clara |
| Crecimiento a más vendedores | Baja | Bajo | Modelo multi-perfil por rol ya previsto |
| Dependencia de proveedores (precio/demora) | Alta | Medio | `lead_time`, `last_checked_at`, estados claros |

---

## 9. Backlog futuro (post-lanzamiento)

- Accesorios, higiene y otras categorías.
- Múltiples vendedores y asignación de pedidos.
- Historial de precios por producto y comparación de proveedores.
- Notificaciones automáticas (email/WhatsApp API oficial).
- Cupones/descuentos y cálculo de envío por zona.
- Programa de fidelidad.
- Blog/contenido SEO (cuidado de mascotas).
- Multi-idioma/multi-moneda (si escala).

---

## 10. Definición de "Terminado" (DoD) por tarea

- Código con tipos, sin `any` injustificado; lint/typecheck/build OK.
- Validación server-side; RLS respetada.
- Responsive + accesible (AA) donde aplique.
- Tests relevantes verdes.
- Documentación actualizada; sin secretos en el repo.
- Deploy en Preview revisado antes de merge a producción.

→ Fase 1 finalizada. Lista para iniciar Fase 2.
