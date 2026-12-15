# 01 — Análisis del proyecto

> Documento de Fase 1. Estado actual del repositorio, recursos disponibles y observaciones.
> Fecha de análisis: 2026-12-10 · Proyecto: **PetShop Luke**

---

## 1. Estado actual de la carpeta

El directorio de trabajo `PetShopLuke` contiene **un único archivo**:

```
PetShopLuke/
└── logopetshopluke.jpeg
```

| Ítem | Resultado |
|------|-----------|
| Código fuente existente | No |
| Configuración de proyecto (package.json, tsconfig, etc.) | No |
| Repositorio Git inicializado | No |
| Otros recursos gráficos (fuentes, SVG, favicon, imágenes de producto) | No |
| Documentación previa | No |
| Archivos ocultos | No |

**Conclusión:** el proyecto está en estado *greenfield*. Se parte exclusivamente del logo como activo de marca. No se eliminó, reemplazó ni modificó ningún archivo durante esta fase.

---

## 2. El logo existente

### 2.1 Ubicación

```
C:\Users\Patricio\Documents\PetShopLuke\logopetshopluke.jpeg
```

> **Nota:** en esta fase el logo **no se mueve ni se modifica**. Su reubicación definitiva se realizará en la Fase 2 (ver `06-plan-desarrollo.md`).

### 2.2 Ficha técnica del archivo

| Propiedad | Valor |
|-----------|-------|
| Nombre | `logopetshopluke.jpeg` |
| Formato | JPEG (JFIF), sin canal alfa (no transparente) |
| Dimensiones | 1024 × 1024 px |
| Relación de aspecto | 1:1 (cuadrada) |
| Espacio de color | RGB 24 bits (sRGB) |
| Resolución declarada | 300 DPI |
| Peso | ≈ 452 KB |
| Fondo | Blanco / blanco cálido (no transparente) |
| Contenido | Emblema circular centrado, con padding interno (~116 px por lado; área útil ≈ 792 × 792 px) |

### 2.3 Descripción del emblema

A partir del análisis de luminancia (mapa de densidad), el logo se describe como:

- Un **emblema circular tipo sello/insignia**, con borde fino doble (anillo externo).
- En su interior contiene **figuras de animales (perro y gato)** enfrentadas, envueltas por un marco ovalado.
- En el centro aparece un **motivo central** (forma tipo hueso/medallón) que concentra la mayor densidad visual.
- El conjunto es **monocromático en tonos marrones**, sobre fondo blanco.

> **Limitación declarada:** el análisis se realizó de forma programática (dimensiones, histogramas de color y mapas de luminancia); no se dispone de lectura visual directa del archivo en este contexto. La interpretación exacta de los símbolos internos (tipo de hueso, posición de las caras, presencia o no de texto/wordmark) **debe confirmarse visualmente** por el responsable de marca durante la Fase 2. Ver `02-identidad-visual.md` §Limitaciones.

---

## 3. Análisis cromático del logo

Se muestreó la totalidad de la imagen cuantizando píxeles. Resultados principales:

### 3.1 Colores dominantes (incluyendo fondo)

| Muestra | Hex aprox. | RGB | Cobertura |
|---------|-----------|-----|-----------|
| Fondo (blanco) | `#FFFFFF` / `#F0F0F0`* | 255,255,255 | ~78 % |
| Camel / tan claro | `#D4A87C` | 212,168,124 | ~6 % |
| Espresso / marrón oscuro | `#3A2418` | 58,36,24 | ~5 % |
| Marrón medio (saddle) | `#C08A58` | 192,136,88 | ~2 % |

\* El valor `#F0F0F0` es un artefacto de la cuantización de blancos casi puros (240–255).

### 3.2 Colores del *foreground* (solo figura, sin fondo)

| Familia | Hex de referencia | RGB | Rol en el logo |
|---------|-------------------|-----|----------------|
| Camel / tan (claro) | `#D2A878` | 210,168,120 | Recreo / luces del emblema |
| Chocolate profundo | `#3A2418` | 58,36,24 | Trazo principal / siluetas |
| Saddle / caramelo | `#C08A58` | 192,138,88 | Tonos medios / transiciones |

### 3.3 Dato crítico de identidad

```
Detección de verdes: 0 píxeles verdes (0 %).
```

El logo es **estrictamente marrón + blanco**. **No contiene verde.** Esta observación condiciona la construcción de la paleta (ver `02-identidad-visual.md`): el verde que pide el brief debe incorporarse como color **secundario de sistema**, armonizado con los marrones del logo, sin alterar el emblema.

---

## 4. Recursos disponibles para las siguientes fases

| Recurso | Estado | Acción en Fase 2 |
|---------|--------|------------------|
| Logo JPEG 1024² | Disponible | Copiar (no mover) a `public/brand/` y derivar tamaños optimizados |
| Versión transparable (PNG/SVG) | **Faltante** | Solicitar/producir al cliente para uso en header y favicon |
| Lockup horizontal (logo + wordmark) | **Faltante** | Proponer composición tipográfica |
| Favicon / apple-touch-icon | **Faltante** | Derivar del emblema |
| Fotos de producto | **Faltante** | Cargar vía Supabase Storage en Fase 4 |

---

## 5. Riesgos y observaciones iniciales

| # | Riesgo / observación | Impacto | Mitigación propuesta |
|---|----------------------|---------|----------------------|
| R1 | Logo es JPEG sin transparencia | Medio | Usar sobre fondos claros; solicitar PNG/SVG transparente |
| R2 | Logo sin verde, brief pide paleta verde+marrón | Medio | Marrones = marca; verdes = sistema/accent (documentado) |
| R3 | No hay versión vectorial | Medio | Vectorizar emblema en Fase 2 para escalado/favicon |
| R4 | No hay wordmark legible/confirmado | Bajo | Definir tipografía de marca y lockup en Fase 2 |
| R5 | Proyecto sin andamiaje técnico | Bajo | Scaffold en Fase 2 (documentado en `03` y `06`) |
| R6 | Modelo sin stock ⇒ precios y disponibilidad manuales | Alto | Modelo de datos y flujo diseñados para precio por pedido (ver `04`, `05`) |
| R7 | Pedidos anónimos sin cuenta | Alto (seguridad) | Toda escritura/lectura de pedidos vía servidor + RLS estricta (ver `03`, `05`) |

---

## 6. Trazabilidad de esta fase

- Entregables generados en `/docs` (6 documentos).
- No se instalaron dependencias.
- No se creó aplicación de prueba.
- No se modificó ni eliminó el logo.
- No se creó esquema SQL ni migraciones (solo diseño documentado).

→ Continuar con `02-identidad-visual.md`.
