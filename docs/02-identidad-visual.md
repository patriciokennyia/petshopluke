# 02 — Identidad visual

> Lineamientos de marca derivados del logo existente y del posicionamiento solicitado.
> Concepto: **comercial, minimalista, natural, moderno, cercano, profesional**, orientado al bienestar de perros y gatos.

---

## 1. Punto de partida: el logo manda

El logo (`logopetshopluke.jpeg`, emblema circular marrón) es la **base obligatoria**. No se rediseña ni se reinterpreta. Toda decisión de color, tipografía y estilo debe **convivir** con él.

### Lo que el logo sí establece
- Una **familia cromática marrón cálida** (camel + chocolate + saddle).
- Un estilo **artesanal/orgánico y cercano**, de sello/insignia.
- Un tono **monocromático** sobrio, apto para fondos claros.

### Lo que el logo NO establece (limitaciones)
| Aspecto | Limitación | Decisión propuesta |
|---------|-----------|--------------------|
| Verde | El logo **no tiene verde** | Se incorpora como **color de sistema** (acciones/navegación), armonizado con los marrones; el verde **no** entra en el emblema |
| Tipografía | No se detecta wordmark legible de forma fiable | Se propone una dupla tipográfica externa (ver §3) y un lockup para Fase 2 |
| Wordmark / nombre | No confirmado dentro del emblema | Crear lockup "PetShop Luke" junto al emblema en Fase 2 |
| Versión vectorial | Solo hay JPEG | Vectorizar en Fase 2 para escalado y favicon |
| Transparencia | JPEG sin alfa | Usar sobre fondos claros o recortar/derivar PNG transparente |

> **Regla de oro:** si el logo y la paleta entran en conflicto, **gana el logo**. Los marrones son la marca; el verde es la capa funcional del producto digital.

---

## 2. Paleta de color

La paleta se organiza en tres capas: **Marca (marrones del logo)** → **Naturaleza (verdes de sistema)** → **Neutros cálidos (crema/arena/blanco)**.

### 2.1 Marca — extraída del logo (primaria)

| Token | Nombre | Hex | RGB | Uso |
|-------|--------|-----|-----|-----|
| `brand-espresso` | Chocolate Luke | `#3A2418` | 58,36,24 | Marca, títulos, textos de énfasis, footer |
| `brand-saddle` | Saddle / caramelo | `#B7773F` | 183,119,63 | Acentos de marca, precios, hover |
| `brand-camel` | Camel / tan | `#D4A87C` | 212,168,124 | Fondos de tarjetas, badges, detalles decorativos |
| `brand-sand` | Arena del emblema | `#EADFC9` | 234,223,201 | Superficies suaves, separadores |

### 2.2 Naturaleza — verdes de sistema (secundaria)

Introducidos para representar bienestar, naturalidad y confianza. **No forman parte del emblema.**

| Token | Nombre | Hex | RGB | Uso |
|-------|--------|-----|-----|-----|
| `green-forest` | Verde bosque | `#2F4A3B` | 47,74,59 | **Acción primaria** (CTA), links, navegación activa |
| `green-olive` | Verde oliva | `#6E7F4E` | 110,127,78 | Estados positivos, etiquetas "natural" |
| `green-sage` | Verde salvia | `#AEBE9E` | 174,190,158 | Fondos de aviso suave, ilustraciones, bordes |

### 2.3 Neutros cálidos (base)

| Token | Nombre | Hex | RGB | Uso |
|-------|--------|-----|-----|-----|
| `neutral-cream` | Crema | `#F8F3E9` | 248,243,233 | Fondo de página (alternativo al blanco) |
| `neutral-white` | Blanco cálido | `#FFFDFA` | 255,253,250 | Superficie principal |
| `neutral-line` | Línea / borde | `#E4D9C7` | 228,217,199 | Bordes, divisores |
| `neutral-ink` | Tinta cálida | `#2B211A` | 43,33,26 | Texto principal |
| `neutral-muted` | Texto secundario | `#6B5E52` | 107,94,82 | Texto de apoyo / metadatos |

### 2.4 Semánticos (feedback)

| Token | Hex | Uso |
|-------|-----|-----|
| `success` | `#4F7A4A` | Pedido confirmado, éxito |
| `warning` | `#C98A2B` | A confirmar precio / pendiente |
| `danger` | `#B4453A` | Error, cancelado |
| `info` | `#4A6B7A` | Información neutral |

### 2.5 Reparto de roles (recomendación)

- **CTA principal** (Agregar al carrito / Enviar pedido): `green-forest` sobre texto blanco cálido. Contrasta y comunica "acción/naturaleza" sin competir con el logo marrón.
- **Precios y destacados**: `brand-saddle` / `brand-espresso` para mantener identidad.
- **Superficies**: `neutral-white` + `neutral-cream`; las tarjetas de producto blancas para que **el producto sea el protagonista**.
- **Detalles/badges** ("Premium", "Económico"): combinar `brand-camel`/`green-sage` con texto `brand-espresso`.

### 2.6 Contraste y accesibilidad (WCAG AA)

| Combinación | Ratio aprox. | Veredicto |
|-------------|--------------|-----------|
| `neutral-ink` sobre `neutral-white` | ~14:1 | ✅ AAA texto |
| `brand-espresso` sobre `neutral-cream` | ~11:1 | ✅ AAA texto |
| Blanco cálido sobre `green-forest` | ~9:1 | ✅ AAA texto |
| Blanco cálido sobre `brand-saddle` | ~3.4:1 | ⚠️ solo texto grande / no body |
| `brand-camel` sobre `neutral-white` | ~2:1 | ❌ decorativo únicamente |
| Texto `neutral-ink` sobre `brand-camel` | ~6:1 | ✅ AA texto |

**Reglas:** nunca usar `brand-camel`/`green-sage` para texto de párrafo; sobre `brand-saddle` usar únicamente texto ≥ 18 px o negrita. Verificar ratios reales en Fase 2 con herramienta de contraste.

---

## 3. Tipografía

> La tipografía **no es derivable del logo** (JPEG sin wordmark legible confirmado). Se propone una dupla que exprese "moderno + natural + cercano + profesional".

### 3.1 Recomendación principal (2 familias, Google Fonts)

| Rol | Fuente | Motivo |
|-----|--------|--------|
| **Títulos / display** | **Poppins** (SemiBold/Bold) | Geométrica, moderna, amable, muy legible en e-commerce |
| **Cuerpo / UI** | **Inter** (400/500/600) | Neutra, excelente legibilidad, números claros para precios |

- **Alternativa más cálida/cercana:** `Nunito` (títulos) + `Inter` (cuerpo) — redondeada, ideal público "pet".
- **Alternativa premium/natural:** `Fraunces` (títulos serif suave) + `Inter` (cuerpo).

**Decisión sugerida para Fase 1:** Poppins + Inter. Cargar con `next/font/google` (autohospedado, sin FOUT, sin costo).

### 3.2 Escala tipográfica (mobile-first)

| Token | Tamaño (móvil → desktop) | Line-height | Uso |
|-------|--------------------------|-------------|-----|
| `display` | 32 → 48 px | 1.1 | Hero |
| `h1` | 28 → 40 px | 1.15 | Título de página |
| `h2` | 24 → 32 px | 1.2 | Secciones |
| `h3` | 20 → 24 px | 1.25 | Tarjetas |
| `body` | 16 px | 1.6 | Texto general |
| `small` | 14 px | 1.5 | Metadatos |
| `caption` | 12 px | 1.4 | Etiquetas |

### 3.3 Lockup / wordmark (para Fase 2)

- Escribir **"PetShop Luke"** con Poppins SemiBold, tracking ligeramente negativo.
- Opción A: emblema a la izquierda + "PetShop Luke" a la derecha (header horizontal).
- Opción B: emblema centrado + wordmark debajo (footer, loading).
- Mantener los marrones del emblema; el wordmark en `brand-espresso`.

---

## 4. Formas, iconografía e ilustración

- **Formas:** curvas suaves, esquinas redondeadas (radio 12–20 px en tarjetas, 999 px en pills/botones). Nada de ángulos duros. El emblema ya es circular → reforzar lo circular/orgánico.
- **Iconografía:** línea fina (stroke 1.5–2 px), estilo *outline* coherente (Lucide). Íconos de perro/gato, hueso, huella, camión de envío, WhatsApp.
- **Ilustración/foto:** priorizar **fotografía real del producto sobre fondo blanco/crema**. No usar ilustraciones genéricas que distraigan: el producto es el protagonista.
- **Motivos de marca:** huella (paw), hueso y silueta perro/gato como elementos decorativos sutiles, muy aligerados y en `brand-camel`/`green-sage` a baja opacidad.

---

## 5. Estilo de marca (dirección de arte)

| Atributo | Cómo se traduce |
|----------|------------------|
| Comercial | Jerarquía clara, precios visibles, CTA obvios, confianza |
| Minimalista | Mucho aire, pocas líneas, foco en producto |
| Natural | Verdes de sistema + neutros cálidos + foto limpia |
| Moderno | Tipografía geométrica, grid limpio, microinteracciones |
| Cercano | formas redondeadas, tono humano, WhatsApp accesible |
| Profesional | consistencia, accesibilidad AA, sin ruido visual |

---

## 6. Aplicación web del logo

### 6.1 Usos correctos
- Sobre **fondo blanco/crema** (`neutral-white`, `neutral-cream`) — uso principal.
- Sobre `brand-espresso` **solo si** se usa versión con fondo/aclarado (el JPEG blanco generaría un cuadrado blanco).
- Header: emblema a ~40 px de alto (con lockup opcional).
- Footer: emblema monocromo claro sobre espresso (requiere derivado para fondo oscuro).

### 6.2 Comportamiento sobre fondos claros y oscuros
- **Fondo claro:** el JPEG funciona tal cual (fondo blanco se integra). Ideal.
- **Fondo oscuro:** el JPEG **no** sirve directo (dejará un recuadro blanco). Se necesita una **versión PNG con transparencia / SVG en blanco-crema o camel**. → Tarea Fase 2.

### 6.3 Legibilidad en tamaños pequeños
- El emblema es detallado; a **< 32 px** los detalles internos se pierden.
- Recomendación: **favicon** derivado simplificado (solo silueta perro/gato o huella) a 16/32 px, no el emblema completo.
- Usar el emblema completo desde **≥ 40 px**.

### 6.4 Área de resguardo y mínimos

| Elemento | Tamaño mínimo | Resguardo |
|----------|---------------|-----------|
| Emblema completo | 40 px alto | 0.5× su altura |
| Wordmark lockup | 120 px ancho | 0.25× altura |
| Favicon simplificado | 16 px | — |

### 6.5 No hacer
- No deformar, rotar ni recolorear el emblema.
- No aplicar sombras duras ni degradados ajenos.
- No ponerlo sobre fondos con bajo contraste o texturas cargadas.
- No recortarlo (respetar el padding interno).

---

## 7. Tokens de diseño (para implementación en Fase 2)

Se exponen como CSS variables + `tailwind.config`. (Sin implementar aún; solo especificación.)

```
--brand-espresso: #3A2418;
--brand-saddle:   #B7773F;
--brand-camel:    #D4A87C;
--brand-sand:     #EADFC9;

--green-forest:   #2F4A3B;
--green-olive:    #6E7F4E;
--green-sage:     #AEBE9E;

--neutral-cream:  #F8F3E9;
--neutral-white:  #FFFDFA;
--neutral-line:   #E4D9C7;
--neutral-ink:    #2B211A;
--neutral-muted:  #6B5E52;

--success: #4F7A4A;
--warning: #C98A2B;
--danger:  #B4453A;
--info:    #4A6B7A;

--radius-card: 16px;
--radius-pill: 999px;
--font-display: 'Poppins', system-ui, sans-serif;
--font-body:    'Inter', system-ui, sans-serif;
```

---

## 8. Resumen de la propuesta de identidad

- **Marca = marrones del logo** (espresso, saddle, camel) → identidad.
- **Sistema = verdes** (forest, olive, sage) → naturaleza y acciones, sin tocar el emblema.
- **Base = neutros cálidos** (crema, blanco cálido, arena) → dejan brillar al producto.
- **Tipografía** = Poppins + Inter (propuesta, no derivada del logo).
- **Estilo** = minimalista orgánico, redondeado, fotográfico, accesible AA.

→ Continuar con `03-arquitectura-tecnica.md`.
