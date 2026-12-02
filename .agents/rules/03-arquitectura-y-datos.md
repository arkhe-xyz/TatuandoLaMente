---
trigger: always_on
---

# Reglas de Arquitectura, Datos y Despliegue — Tatuando La Mente

## Principio de Diseño Evolutivo (V1 → V5)
Toda decisión técnica en **Fase I — Arkhé (V1)** debe sostener sin migraciones destructivas las fases **Logos (V2)**, **Paideia (V3)**, **Praxis (V4)** y **Telos (V5)**:
- **Identidad basada en UID (`uid` de Firebase Auth), nunca en el correo electrónico.** Esto garantiza que Javier pueda cambiar de `javiercarrillo90.2026@gmail.com` al futuro correo oficial de *Tatuando La Mente* sin perder su rol, accesos ni registros históricos.
- **Capa de acceso a datos aislada (`src/lib/db/`):** Ningún componente UI debe consultar Firestore directamente. Todas las lecturas y escrituras pasan por repositorios tipados en `src/lib/db/` y esquemas validados con Zod.
- **Campos puente hacia V3–V5 desde V1:** Los documentos de `wishlist_mentoria` y `analytics_events` registran el origen de tráfico (`source`), `videoPilarIdAtSignup` y campos opcionales reservados (`convertedToMemberUid`, `convertedAt`) para conectar los leads de V1 con los participantes del portal de Mentoría en V3–V5.

## Stack Tecnológico y Hosting
- **Framework:** Next.js (App Router) + TypeScript estricto.
- **Estilos:** Tailwind CSS con variables CSS semánticas en `:root` alineadas a `#000F08`, `#D0972E`, `#E6E8E6`.
- **Base de Datos y Auth:** Firebase (Firestore + Firebase Authentication + Firebase Admin SDK en Route Handlers / Server Actions).
- **Correos Transaccionales:** Resend (plantilla dinámica leída desde `site_config/landing`).
- **Hosting y Runtime:** **Vercel** (soporte nativo para Next.js App Router, SSR, Route Handlers y variables de entorno para producción y previews).

## Contenido Dinámico Gobernado por `/admin`
La Landing Page debe leer de Firestore (`site_config/landing`) con caché revalidable:
- `logoVideoUrl`: Video de logo/identidad administrado desde `/admin`.
- `videoPilarUrl` y `videoPilarTitle`: Video Pilar de YouTube mostrado en la landing.
- `videoMatrizUrl`: Video Matriz al que se dirige tras registrarse en el Wishlist.
- `wishlistEmailTemplate`: Asunto, mensaje, texto del botón y URL del recurso aplicable (arsenal privado) que envía Resend al registrarse.
- `cancellationPolicyMarkdown`: Políticas de cancelación de citas editables para la vista legal.

## Seguridad y Firestore Rules (Obligatorio)
- **Delegación obligatoria:** Siempre que se cree o modifique `firestore.rules`, se debe delegar la autoría y endurecimiento al subagente `firestore-rules-author`.
- **Principio de menor privilegio:**
  - `wishlist_mentoria`, `valoraciones_tatuaje` y `analytics_events`: escritura controlada mediante API Routes de Next.js con validación de servidor y rate-limiting básico; lectura y actualización estrictamente restringidas a usuarios con rol `admin` (`Javier`, `Flor`, `Airen`).
  - `valoraciones_tatuaje`: **nunca debe incluir campo `email`** en su esquema ni en su payload.
  - `site_config/landing`: lectura pública únicamente de los campos públicos (videos, textos legales); el borrador o configuración privada de correo solo se expone a administradores autenticados.

## Convenciones de Código y Calidad
- Respetar las guías de `modern-web-guidance` para HTML, CSS, tipografía, formularios y accesibilidad.
- Usar propiedades lógicas CSS (`margin-block`, `padding-inline`, `border-block-end`) y unidades `rem`/`clamp()` para tipografía.
- Mantener funciones pequeñas, tipado TypeScript sin `any` injustificados y validación en cliente + servidor.
