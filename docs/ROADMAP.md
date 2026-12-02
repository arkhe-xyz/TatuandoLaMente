# Roadmap del Proyecto — Tatuando La Mente (Fases I → V)

Este documento organiza la ejecución inmediata de **1 semana** para **(Arkhé / Fase I - Landing Page V1)** y la secuencia evolutiva hacia las siguientes fases de la filosofía griega clásica.

---

## Fase I — Arkhé (Landing Page V1 + Portal Privado `/admin`) — 1 Semana

### Paso 0 — Cimientos, Reglas y Documentación Técnica (Completado / Día 1)
- Creación de `.agents/rules/` para alinear tanto a Antigravity IDE como a Antigravity 2.0.
- Organización de documentos de alcance en `docs/alcance/` y redacción de arquitectura, esquema de base de datos (V1–V5), sistema visual y flujos.

### Paso 1 — Inicialización de Proyecto y Tipografía/Paleta (Día 1)
- Inicializar proyecto Next.js (App Router + TypeScript + Tailwind CSS) y preparar despliegue para **Vercel**.
- Configurar variables globales (`#000F08`, `#D0972E`, `#E6E8E6`), cargar fuentes **Plus Jakarta Sans** y **Figtree** vía `next/font/google`, y ubicar logotipos en `public/assets/logos/`.

### Paso 2 — Hero y Lienzo Mandala Estilo *Amaziograph* (Días 1–2)
- Construir Hero con composición inspirada en la referencia elegida:
  - Superior izquierda: `Javier Carrillo` (weight `740`).
  - Superior derecha: CTA `Suscríbete` (`#D0972E`).
  - Inferior izquierda: instrucciones, selector de `5–9` lados de simetría y botón para borrar trazo.
  - Fondo completo: Canvas interactivo fluido estilo *Amaziograph* con inversión `#000F08` ↔ `#E6E8E6` + Logo Video dinámico.

### Paso 3 — Secciones Públicas, Embudos Separados y Marco Legal (Días 2–3)
- **Wishlist Mentoría:** Formulario de correo único + pantalla de agradecimiento conectada al Video Matriz / inicio.
- **Video Pilar de YouTube:** Reproductor dinámico + enlace al canal.
- **Valoración de Tatuaje (sin correo):** Validación estricta de fecha máxima a 1 semana y los 5 campos confirmados.
- **Páginas Legales:** Política de Privacidad, Términos y Condiciones y **Políticas de Cancelación de Citas**.

### Paso 4 — Firebase, Resend y Analítica Nativa (Días 3–5)
- Configurar proyecto Firebase (`kristhinaperezh@gmail.com`), Authentication, Admin SDK y repositorios en `src/lib/db/`.
- Delegar `firestore.rules` a `firestore-rules-author`.
- Conectar Resend leyendo la plantilla editable desde `site_config/landing`.
- Implementar tracker nativo de origen (`?ref=` / `referrer`), atención por sección e interacción con el mandala.

### Paso 5 — Portal Privado `/admin` (Días 5–6)
- Habilitar acceso por UID para **Javier** (`javiercarrillo90.2026@gmail.com`), **Flor** (`Floooorecer.fmp@gmail.com`) y **Airen**.
- Pantallas editoriales sin contenedores: analíticas estratégicas, gestor de Logo Video / Video Pilar / Video Matriz, editor del correo automático del Wishlist, editor de políticas de cancelación, exportador CSV del Wishlist y bandeja de valoraciones con acceso directo a WhatsApp.

### Paso 6 — QA Móvil, Dominio y Despliegue en Vercel (Día 7)
- Pruebas en dispositivos móviles (fluidez táctil del mandala y formularios).
- Despliegue en **Vercel** y conexión DNS de `tatuandolamente.ink`.

---

## Fases Futuras (Se detallarán conforme avance el proyecto)

- **Fase II — Logos (V2):** Integración de la esfera 3D del Cubo de Metatrón (trabajada en Womp) y refinamiento visual.
- **Fase III — Paideia (V3):** Apertura del portal privado `/portal` para que Javier suba y estructure su **Mentoría** y **Manuales de Implementación** usando `manuales_implementacion` y `modulos`.
- **Fase IV — Praxis (V4):** Acceso individual para participantes con seguimiento en tiempo real de su progreso por cada módulo (`inscripciones` y `progreso_modulos`).
- **Fase V — Telos (V5):** Consolidación del ecosistema formativo completo, métricas de avance y comunidad.
