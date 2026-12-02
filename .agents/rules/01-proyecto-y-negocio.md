---
trigger: always_on
---

# Reglas de Proyecto y Negocio — Tatuando La Mente

## Identidad del Proyecto
- **Proyecto:** Tatuando La Mente (`tatuandolamente.ink`)
- **Amigo:** Javier Carrillo
- **Colaboradora:** Flor (`Floooorecer.fmp@gmail.com`)
- **Agencia / Desarrollo:** Arkhé (`arkhedev.xyz`) — Airen (programadora, consultora de proyecto, solutions architect y creative tech lead)
- **Cuenta base Firebase / proyecto:** `kristhinaperezh@gmail.com`

## Evolución Filosófica por Fases
El proyecto crece de manera aditiva sobre la misma base técnica:
1. **Fase I — Arkhé (V1):** Landing Page minimalista interactiva (Mandala estilo Amaziograph + Video Pilar + Wishlist de Mentoría + Valoración de Tatuaje sin correo + Marco Legal + Políticas de Cancelación) y Portal Privado `/admin` con analítica nativa y gestión en vivo.
2. **Fase II — Logos (V2):** Integración de la esfera 3D del Cubo de Metatrón (trabajada en Womp) y evolución visual.
3. **Fase III — Paideia (V3):** Portal de Mentoría donde Javier publica y organiza sus Manuales de Implementación.
4. **Fase IV — Praxis (V4):** Acceso de participantes de la Mentoría con seguimiento individual de progreso por módulo.
5. **Fase V — Telos (V5):** Ecosistema formativo consolidado con analítica de aprendizaje y comunidad.

## Terminología Obligatoria y Prohibida
- **Prohibido usar la palabra "curso" o "cursos"** en código UI, textos, documentación, etiquetas de base de datos visibles o correos. Usar siempre **Mentoría** y **Manuales de Implementación**.
- **Prohibido referirse a Javier como "cliente"** en textos visibles o entregables. Usar **Amigo** para Javier y **personas interesadas** o **participantes** para su audiencia.
- **Cero emojis** en interfaz pública, `/admin`, correos y documentación técnica.

## Separación Estricta de Embudos (Regla Crítica)
1. **Embudo Mentoría (Wishlist):**
   - CTA principal (`Suscríbete`) enfocado exclusivamente en quienes quieren entrar a la **Mentoría**.
   - Solicita únicamente **correo electrónico**.
   - Flujo post-registro: mensaje en pantalla (*"Gracias por registrarte, en unos minutos recibirás un correo electrónico con mi arsenal privado de herramientas y recursos"*) con enlace al **Video Matriz de YouTube** o al inicio de `tatuandolamente.ink`.
   - Envía correo automático vía **Resend** cuya plantilla (asunto, cuerpo y enlace) es editable en vivo por Javier y Flor desde `/admin` (requisito interno de desarrollo).
2. **Embudo Tatuaje (Valoración):**
   - **Prohibido pedir correo electrónico** en el formulario de valoración de tatuaje (para no mezclar interesados en Mentoría con quienes desean tatuarse).
   - Campos exactos confirmados: **Nombre**, **Teléfono**, **Fecha tentativa para tu tatuaje**, **Lugar del cuerpo**, **Descripción completa de la idea (lo más detallada posible)**.
   - Disponibilidad de agenda restringida a **1 semana máximo** hacia adelante desde la fecha actual.
   - Marco legal obligatorio: Política de Privacidad, Términos y Condiciones y **Políticas de Cancelación de Citas**.

## Portal Privado `/admin` (3 Accesos)
1. **Javier:** `javiercarrillo90.2026@gmail.com` (diseñado para poder cambiar su correo al futuro correo oficial de *Tatuando La Mente* sin perder propiedad ni datos).
2. **Flor:** `Floooorecer.fmp@gmail.com`
3. **Airen:** Programadora (`Arkhé`).

## Capacidades Administrables en `/admin` (V1)
- Actualizar en vivo el **Logo Video**, el **Video Pilar de YouTube** y el **Video Matriz**.
- Personalizar el texto, asunto y enlace del **correo automático del Wishlist**.
- Editar/publicar las **Políticas de Cancelación de Citas**.
- Consultar y exportar a CSV/Excel la lista de **Wishlist de Mentoría**.
- Gestionar la bandeja de **Valoraciones de Tatuaje** con acceso directo a WhatsApp y cambio de estatus.
- Visualizar analíticas nativas: origen de tráfico (Instagram, WhatsApp, YouTube, TikTok, Directo + generador de links `?ref=`), tiempo de permanencia por sección y mandala, embudo de conversión, rendimiento de YouTube y demanda por zonas del cuerpo / fechas tentativas.
