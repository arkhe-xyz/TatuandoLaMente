# Sistema de Diseño y UX — Tatuando La Mente

Este documento define las decisiones visuales, tipográficas e interactivas obligatorias para **Landing Page V1** y **Portal Privado `/admin`**.

---

## 1. Paleta Cromática Oficial (Estricta)

No se permiten colores brillantes, gradientes neón ni colores fuera de estos tres valores base y sus opacidades derivadas:

- **Oscuro Principal / Negro Carbón:** `#080908`
- **Acento Primario / CTAs:** `#D0972E`
- **Claro Editorial / Texto sobre Oscuro:** `#E6E8E6`

Tokens CSS recomendados en `:root`:

```css
:root {
  --bg-dark: #080908;
  --bg-light: #e6e8e6;
  --ink-light: #e6e8e6;
  --ink-dark: #080908;
  --accent-gold: #d0972e;

  --ink-light-muted: rgba(230, 232, 230, 0.72);
  --ink-dark-muted: rgba(8, 9, 8, 0.72);
  --hairline-gold: rgba(208, 151, 46, 0.30);
  --hairline-light: rgba(230, 232, 230, 0.16);
  --hairline-dark: rgba(8, 9, 8, 0.16);
}
```

---

## 2. Sistema Tipográfico

- **Encabezados (Headers):** **Panchang** (`src/app/fonts/Panchang-Bold.woff2` vía `next/font/local`, `--font-heading`, peso `700`).
  - En el Hero, **JAVIER CARRILLO** se presenta en dos líneas, mayúsculas y peso `740`.
- **Cuerpo de Texto, Formularios, UI y Wordmark (`Arkhé`):** **Figtree** (`next/font/google`, fuente variable, `--font-body`).
- **Reglas de escala:** Uso exclusivo de `rem`, `line-height` sin unidad (`1.5`–`1.65`) y `clamp()` acotado (`max <= 2.5 * min`) para respetar zoom y accesibilidad.

---

## 3. Filosofía Cero Contenedores (Landing y `/admin`)

- **Sin tarjetas ni cajas cerradas:** No usar `border: 1px solid` alrededor de bloques, paneles sombreados, `border-radius` de tarjeta ni `box-shadow`.
- **Estructura abierta:** Tanto la página pública como `/admin` utilizan flujo abierto sobre el lienzo `#080908` (y contraste `#E6E8E6`), organizando métricas, listados y formularios mediante alineación tipográfica limpia y líneas divisorias horizontales de `1px`.
- **Inputs minimalistas:** Campos de formulario definidos únicamente con borde inferior (`border-block-end: 1px solid var(--hairline-gold)`), fondo transparente y estado activo en `#D0972E`.
- **Cero emojis:** Ningún elemento visual, botón, estado o mensaje contiene emojis.

---

## 4. Composición del Hero (Referencia: `heroz-xmas-2024.webflow.io`)

El primer viewport (`100svh`) mantiene una distribución perimetral limpia con máximo espacio negativo para el lienzo interactivo y el Logo Video:

```text
+-------------------------------------------------------------------+
| Javier Carrillo (Plus Jakarta Sans 740)     Suscríbete (#D0972E)  |
|                                                                   |
|                                                                   |
|                   [ Lienzo Mandala Interactivo ]                  |
|                   [ + Logo Video (desde /admin) ]                 |
|                                                                   |
|                                                                   |
| Dibuja en el fondo · Simetría: 5  6  7  8  9 · Borrar trazo       |
+-------------------------------------------------------------------+
```

1. **Esquina superior izquierda:** `Javier Carrillo` con peso `740` en Plus Jakarta Sans.
2. **Esquina superior derecha:** CTA `Suscríbete` en `#D0972E`, enfocado al Wishlist de la **Mentoría**.
3. **Esquina inferior izquierda:** Instrucciones discretas para invitar a dibujar en el mandala + selector minimalista de lados (**5, 6, 7, 8 o 9**) + botón **Borrar trazo**.
4. **Área central / fondo:** El lienzo interactivo de mandala ocupa el 100% del fondo y convive con el **Logo Video** administrado desde `/admin`.

---

## 5. Especificación del Motor Mandala (Estilo *Amaziograph*)

Para lograr la fluidez y respuesta orgánica que Javier busca respecto a *Amaziograph*:
- **Suavizado de trazo:** En lugar de unir puntos con rectas rígidas (`lineTo`), se calculan puntos medios entre eventos de puntero (`PointerEvent`) y se dibujan segmentos con `quadraticCurveTo`, produciendo curvas sedosas a cualquier velocidad.
- **Simetría radial + reflexión configurable (`N = 5..9`):**
  - El usuario selecciona `5`, `6`, `7`, `8` o `9` ejes desde la esquina inferior izquierda.
  - Por cada segmento trazado alrededor del centro `(cx, cy)`, el motor rota el segmento `k * (2 * Math.PI / N)` para `k = 0..N-1` (y opcionalmente refleja en espejo para reforzar el efecto caleidoscópico).
- **Persistencia en el scroll y contraste:**
  - Los trazos permanecen estáticos en el fondo mientras el usuario se desplaza por las secciones.
  - El fondo permanece constante en `#080908`, mientras el mandala se renderiza en blanco (`#FFFFFF`) en el Hero y la sección inferior de dibujo y transiciona a gris neutro atenuado en las secciones intermedias.
- **Pincel predeterminado, deshacer y limpieza:** El pincel inicial es **Pluma** (seguido de Lápiz y Graffiti). Incluye botón **Deshacer** (`Undo`) para revertir trazos recientes y botón de limpieza que reinicia el lienzo y registra el evento en la analítica.
- **Rendimiento:** Escalado por `devicePixelRatio` en canvas, listener pasivo de `resize` y pausa automática cuando la pestaña no está visible.
