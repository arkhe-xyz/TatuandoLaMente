# Documentación Técnica — Tatuando La Mente

**Proyecto:** Tatuando La Mente (`tatuandolamente.ink`)  
**Amigo:** Javier Carrillo  
**Desarrollado por:** Arkhé (`arkhedev.xyz`) — Airen  
**Estado:** Paso 0 completado (Reglas de entorno y documentación técnica base)  
**Hosting Objetivo:** Vercel  

---

## Índice de Documentos

### Documentación Técnica (Ingeniería y Producto V1 → V5)
- [ARQUITECTURA.md](./ARQUITECTURA.md) — Arquitectura del sistema, despliegue en Vercel, rutas App Router, separación de capas y diseño evolutivo hacia el portal de Mentoría (Fases III–V).
- [BASE_DE_DATOS.md](./BASE_DE_DATOS.md) — Esquema completo en Firebase Firestore (colecciones activas de V1, colecciones reservadas para V3–V5, interfaces TypeScript, índices compuestos y políticas de seguridad).
- [DISENO_Y_UX.md](./DISENO_Y_UX.md) — Sistema visual oficial (`#000F08`, `#D0972E`, `#E6E8E6`), tipografías (`Plus Jakarta Sans`, `Figtree`), composición del Hero, filosofía cero contenedores y especificación técnica del lienzo Mandala estilo *Amaziograph*.
- [FLUJO_USUARIOS.md](./FLUJO_USUARIOS.md) — Diagramas de flujo de visitantes (Mentoría vs. Valoración de Tatuaje), flujo de agradecimiento y correo automático, operación en `/admin` y recorrido futuro del participante en V3–V5.
- [ROADMAP.md](./ROADMAP.md) — Plan de ejecución de 7 días para **(Arkhé / Fase I - Landing Page V1)** y hoja de ruta hacia **Logos**, **Paideia**, **Praxis** y **Telos**.

### Entregables de Alcance para Javier Carrillo
- [ALCANCE_FASE_I_ARKHE.pdf](./alcance/ALCANCE_FASE_I_ARKHE.pdf) — Documento formal de alcance aprobado en PDF (7 páginas).
- [ALCANCE_FASE_I_ARKHE.html](./alcance/ALCANCE_FASE_I_ARKHE.html) — Versión web fuente del documento de alcance.
- [ALCANCE_FASE_I_ARKHE.md](./alcance/ALCANCE_FASE_I_ARKHE.md) — Versión Markdown del documento de alcance.

---

## Preparación de Activos Locales (Paso 1)

Los activos estáticos del proyecto se organizan en:
- `public/assets/logos/` — Logotipos oficiales proporcionados por Javier Carrillo (el Logo Video se carga dinámicamente desde `/admin`).
- Tipografías (**Plus Jakarta Sans** y **Figtree**) cargadas automáticamente mediante `next/font/google`.
