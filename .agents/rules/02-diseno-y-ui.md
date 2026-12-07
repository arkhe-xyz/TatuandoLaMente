---
trigger: always_on
---

# Reglas de Diseño, UI/UX y Estética — Tatuando La Mente

## Paleta Cromática Oficial (Estricta)
Todo el sistema visual (Landing Page pública, páginas legales y Portal Privado `/admin`) debe regirse estrictamente por estos tres valores, sin colores brillantes, neones ni sombras llamativas:
- **Oscuro Principal / Negro Carbón:** `#080908`
- **Acento / CTAs Primarios:** `#D0972E`
- **Claro Editorial / Texto sobre Oscuro:** `#E6E8E6`

Derivaciones permitidas únicamente mediante opacidad sobre estos mismos tokens:
- Líneas divisoras sutiles (`1px`): `rgba(208, 151, 46, 0.30)` (`#D0972E` al 30%) o `rgba(230, 232, 230, 0.16)`.
- Texto secundario sobre oscuro: `rgba(230, 232, 230, 0.72)`.
- Texto secundario sobre claro: `rgba(8, 9, 8, 0.72)`.

## Sistema Tipográfico
- **Headers / Títulos:** **Panchang** (`src/app/fonts/Panchang-Bold.woff2` vía `next/font/local`, CSS `--font-heading`, peso `700`).
  - En el Hero, **JAVIER CARRILLO** se presenta en dos líneas, en mayúsculas y peso `740`.
- **Cuerpo / UI / Formularios / Tablas / Wordmark (`Arkhé`):** **Figtree** (`next/font/google`, fuente variable, CSS `--font-body`, `font-family: var(--font-body), sans-serif`).

## Regla de Cero Contenedores (Landing Page y `/admin`)
- **Prohibido usar tarjetas (`cards`), cajas con bordes completos, paneles sombreados, fondos rellenos para agrupar bloques o `box-shadow` decorativos.**
- La jerarquía visual se construye únicamente mediante **espacio negativo generoso**, contraste tipográfico, alineación limpia en columnas abiertas y **líneas divisorias horizontales ultra finas (`1px`)**.
- En `/admin`, los listados de Wishlist, citas y métricas deben presentarse en formato editorial abierto (filas separadas por líneas horizontales finas, sin recuadros ni bordes laterales).
- **Cero emojis** en cualquier elemento de UI.

## Estructura del Hero (Referencia de Composición: `heroz-xmas-2024.webflow.io`)
El viewport inicial (`100svh`) mantiene una composición minimalista anclada en las esquinas sobre el lienzo completo:
1. **Esquina superior izquierda:** `Javier Carrillo` en Plus Jakarta Sans con `font-weight: 740`.
2. **Esquina superior derecha:** CTA directo `Suscríbete` en `#D0972E` que enfoca o abre el flujo del Wishlist de Mentoría.
3. **Esquina inferior izquierda:** Instrucciones discretas de interacción para dibujar el mandala + selector minimalista de simetría (**5 a 9 lados**) y botón limpio para **borrar el trazo**.
4. **Centro / Fondo completo:** Lienzo interactivo de mandala estilo **Amaziograph** ocupando toda la pantalla, junto con el **Logo Video** administrado dinámicamente desde `/admin`.

## Motor Interactivo del Mandala (Estilo Amaziograph)
- Implementado con **HTML5 Canvas API** y suavizado de trazos mediante curvas Bézier cuadráticas para lograr fluidez tipo *Amaziograph* en mouse y eventos táctiles (`PointerEvents`).
- Selector discreto de **5, 6, 7, 8 o 9 ejes de simetría radial**, pinceles (**Pluma** por defecto, **Lápiz** y **Graffiti**), botón **Deshacer** (`Undo`) y botón **Borrar / Limpiar lienzo** que reinicia el trazo sin recargar la página.
- Los trazos permanecen estáticos en el fondo mientras el usuario navega.
- **Contraste sobre Negro Carbón:** el fondo permanece en `#080908` en toda la experiencia; el mandala se traza en blanco (`#FFFFFF`) en el Hero y en la sección inferior de dibujo, y transiciona a gris neutro atenuado sobre las secciones de lectura intermedia.
