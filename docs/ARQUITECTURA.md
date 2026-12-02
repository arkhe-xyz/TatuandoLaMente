# Arquitectura del Sistema — Tatuando La Mente (V1 → V5)

Este documento define la arquitectura técnica de **Tatuando La Mente** desde **(Arkhé / Fase I - Landing Page V1)** hasta la consolidación del portal completo de Mentoría y Manuales de Implementación (**Fases III–V**). El principio rector es construir una base limpia y modular en la que cada fase futura se sume de forma aditiva sin rehacer rutas, base de datos ni identidad.

---

## 1. Diagrama General de Arquitectura (Fase I — Arkhé)

```mermaid
flowchart LR
  Visitor["Visitante Web (Desktop / Móvil)"] --> Vercel["Vercel Edge + Next.js App Router"]
  Admin["Javier / Flor / Airen (/admin)"] --> Vercel

  Vercel --> PublicUI["Landing Page V1 + Mandala Canvas"]
  Vercel --> AdminUI["Portal Privado /admin (Cero Contenedores)"]
  Vercel --> ApiRoutes["Next.js Route Handlers (/api/*)"]

  ApiRoutes --> FirebaseAdmin["Firebase Admin SDK"]
  AdminUI --> FirebaseAuth["Firebase Auth (UID RBAC)"]
  FirebaseAdmin --> Firestore["Cloud Firestore"]
  ApiRoutes --> Resend["Resend API (Correo Editable Wishlist)"]
  PublicUI --> Analytics["Tracker Nativo (Intersección + Origen)"]
  Analytics --> ApiRoutes
```

---

## 2. Stack Tecnológico y Justificación Evolutiva

- **Framework Web:** **Next.js (App Router + TypeScript)**. Permite servir la Landing Page pública con rendimiento óptimo, ejecutar endpoints seguros en `/api/*` para proteger escrituras y analíticas, y habilitar en Fases III–V las rutas autenticadas `/portal` para participantes sin cambiar de repositorio.
- **Despliegue y Hosting:** **Vercel** con soporte nativo para Next.js App Router, desplegando directamente desde Git hacia `tatuandolamente.ink` con variables de entorno separadas para producción y previews.
- **Estilos:** **Tailwind CSS v4 + CSS Custom Properties** en `:root` para gobernar estrictamente `#000F08`, `#D0972E` y `#E6E8E6` sin valores dispersos.
- **Motor Interactivo:** **HTML5 Canvas API + PointerEvents** nativo, sin dependencias pesadas, con suavizado por curvas Bézier cuadráticas para lograr el trazo fluido estilo *Amaziograph* en 5–9 ejes de simetría.
- **Base de Datos y Autenticación:** **Firebase (Authentication + Cloud Firestore)**.
  - En V1 administra usuarios del portal `/admin`, configuración dinámica, leads de Mentoría, solicitudes de tatuaje y eventos de analítica.
  - En V3–V5 suma el catálogo de **Manuales de Implementación**, módulos y progreso en tiempo real de cada participante.
- **Correos Transaccionales:** **Resend**. Envía el correo automático de bienvenida al Wishlist leyendo en vivo la plantilla configurable por Javier y Flor en Firestore.
- **Evolución Multimedia (Fases II–V):**
  - **V1:** Logo Video, Video Pilar y Video Matriz gestionados por URL/embed desde `/admin`.
  - **V2 (Logos):** Esfera 3D de Metatrón (Womp / Three.js) montada como capa progresiva sobre el Hero/sección 3D sin romper el lienzo V1.
  - **V3–V5 (Paideia, Praxis, Telos):** Integración con **Mux**, **Bunny Stream** o **Vimeo Privado** para los videos de los Manuales de Implementación; Firestore guarda únicamente los metadatos y porcentajes de progreso.

---

## 3. Estructura de Carpetas del Proyecto (Blueprint V1 → V5)

```text
/
├── .agents/
│   └── rules/                      # Reglas siempre activas (Antigravity IDE y 2.0)
├── docs/
│   ├── alcance/                    # Documentos de alcance entregados a Javier
│   ├── ARQUITECTURA.md
│   ├── BASE_DE_DATOS.md
│   ├── DISENO_Y_UX.md
│   ├── FLUJO_USUARIOS.md
│   └── ROADMAP.md
├── public/
│   ├── assets/logos/               # Logotipos oficiales
│   └── fonts/                      # Panchang y Metro Nova (.woff2)
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx            # Landing Page V1
│   │   │   ├── privacidad/         # Política de Privacidad
│   │   │   ├── terminos/           # Términos y Condiciones
│   │   │   └── cancelacion/        # Políticas de Cancelación de Citas
│   │   ├── admin/
│   │   │   ├── login/page.tsx      # Acceso privado (Javier, Flor, Airen)
│   │   │   └── page.tsx            # Panel de Analíticas, Videos, Wishlist, Citas y Email
│   │   ├── portal/                 # [Reservado V3–V5] Portal de Mentoría y Progreso
│   │   └── api/
│   │       ├── wishlist/route.ts   # Registro Mentoría + envío Resend dinámico
│   │       ├── valoracion/route.ts # Solicitud tatuaje (sin correo)
│   │       ├── analytics/route.ts  # Ingesta de sesiones, sección activa y clics
│   │       ├── config/route.ts     # Lectura/actualización de site_config (Admin)
│   │       └── export/route.ts     # Exportación CSV de Wishlist y valoraciones
│   ├── components/
│   │   ├── canvas/
│   │   │   └── MandalaCanvas.tsx   # Motor Amaziograph (5-9 lados, borrar, inversión)
│   │   ├── landing/                # Hero, VideoPilar, ValoracionForm, WishlistCTA
│   │   └── admin/                  # Tablas abiertas sin contenedores, EmailEditor, Charts
│   └── lib/
│       ├── firebase/
│       │   ├── client.ts           # SDK cliente (Auth + lectura controlada)
│       │   └── admin.ts            # Firebase Admin SDK (servidor Netlify)
│       ├── db/                     # Capa de repositorios desacoplada
│       │   ├── configRepo.ts
│       │   ├── wishlistRepo.ts
│       │   ├── valoracionRepo.ts
│       │   ├── analyticsRepo.ts
│       │   └── mentoriaRepo.ts     # [Reservado V3–V5] Manuales y Progreso
│       ├── analytics/
│       │   └── tracker.ts          # IntersectionObserver + Page Visibility + ?ref=
│       ├── email/
│       │   └── sendWishlistWelcome.ts
│       └── validation/             # Esquemas Zod compartidos cliente/servidor
└── firestore.rules                 # Autoría delegada a firestore-rules-author
```

---

## 4. Identidad Flexible e Independencia de Correo (Requisito de Javier)

Javier indicó que iniciará con `javiercarrillo90.2026@gmail.com` y posteriormente creará un correo oficial para *Tatuando La Mente*. Para soportar este cambio sin fricciones:
1. Todos los permisos en Firestore y en el servidor verifican el **Firebase `uid`** del usuario y su documento `users/{uid}` (con `role: "admin"`), **nunca el string de su correo**.
2. Al cambiar Javier su correo en Firebase Auth (o al vincular el nuevo correo oficial desde `/admin` mediante Firebase Admin SDK), conserva intactos su rol, historial de cambios y acceso al portal.
3. Flor (`Floooorecer.fmp@gmail.com`) y Airen cuentan con sus propios `uid` independientes dentro de `users/{uid}` con rol `admin`.

---

## 5. Gestión Dinámica desde `/admin` (Media, Correo y Políticas)

El documento `site_config/landing` en Firestore centraliza todo el contenido dinámico de V1 para que Javier y Flor operen con total autonomía:
- **Logo Video:** URL/origen del video de marca mostrado en la Landing Page.
- **Video Pilar de YouTube:** URL y título del video donde Javier explica qué encontrarán dentro de la plataforma al registrarse.
- **Video Matriz de YouTube:** Destino sugerido en la pantalla de agradecimiento posterior al registro del Wishlist.
- **Plantilla de Correo del Wishlist (Requisito interno):** Asunto, cuerpo en texto/bloques limpios, etiqueta del enlace y URL del recurso aplicable (arsenal privado), consumidos en tiempo real por `sendWishlistWelcome.ts` al disparar Resend.
- **Políticas de Cancelación de Citas:** Contenido editable reflejado automáticamente en `/cancelacion` y enlazado junto al formulario de valoración.

---

## 6. Telemetría Nativa y Preparación de Datos para V3–V5

Desde V1 recolectaremos datos estructurados con impacto directo para las futuras fases de Mentoría:
- **Atribución de origen (`?ref=` + `document.referrer`):** Guarda el canal exacto (`ig`, `wa`, `yt`, `tt`, `direct`) en la sesión y en cada registro de `wishlist_mentoria` y `valoraciones_tatuaje`.
- **Atención por sección y Mandala:** `IntersectionObserver` + `Page Visibility API` acumulan segundos activos reales por bloque (`hero_mandala`, `video_pilar`, `valoracion_tatuaje`, `cierre_wishlist`) y segundos interactuando con el lienzo.
- **Impacto por Video Pilar (`videoPilarIdAtSignup`):** Cada registro de Wishlist guarda qué Video Pilar estaba activo en ese momento. En V3, Javier sabrá exactamente qué temas de YouTube generaron más participantes reales de su Mentoría y qué **Manuales de Implementación** priorizar.
- **Separación estricta de datos de Tatuaje:** `POST /api/valoracion` rechaza explícitamente cualquier campo `email` en su esquema Zod, garantizando cero mezcla con la base de datos de Mentoría.
