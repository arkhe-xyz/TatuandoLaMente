# Flujo de Usuarios y Operación — Tatuando La Mente

Este documento describe los recorridos completos de los visitantes públicos (separando estrictamente **Mentoría** de **Valoración de Tatuaje**), la operación del equipo en `/admin` y la transición hacia las fases de **Mentoría y Manuales de Implementación (V3–V5)**.

---

## 1. Flujo Público del Visitante (Fase I — Arkhé)

```mermaid
flowchart TD
  Entry["Llega a tatuandolamente.ink (?ref=ig / wa / yt / tt)"] --> Session["Tracker detecta origen y crea sesión"]
  Session --> Hero["Hero: Mandala Amaziograph (5-9 lados) + Logo Video + CTA Suscríbete"]
  Hero --> VideoPilar["Sección Video Pilar (explica qué hay dentro al dejar correo)"]
  VideoPilar --> Decision{"¿Qué le interesa al visitante?"}

  Decision -->|"Quiere entrar a la Mentoría"| Wishlist["Wishlist Mentoría (Solo Correo)"]
  Wishlist --> Thanks["Pantalla Gracias + CTA Video Matriz / Inicio"]
  Wishlist --> Resend["Correo automático vía Resend (Plantilla editable en /admin)"]

  Decision -->|"Quiere tatuarse con Javier"| Valoracion["Agenda de Valoración (Máx. 7 días, SIN correo)"]
  Valoracion --> Legal["Enlace a Políticas de Cancelación, Privacidad y Términos"]
  Valoracion --> SavedTattoo["Guardado en bandeja /admin para contacto por WhatsApp"]
```

---

## 2. Flujo de Agradecimiento y Correo Automático (Wishlist Mentoría)

1. El visitante hace clic en **Suscríbete** (esquina superior derecha del Hero o sección de cierre) e ingresa únicamente su **correo electrónico**.
2. `/api/wishlist` valida el correo, registra la fuente de tráfico (`source`) y el `videoPilarIdAtSignup` activo en `wishlist_mentoria`, y dispara el envío vía **Resend**.
3. El correo se construye dinámicamente usando la plantilla guardada en `site_config/landing` (`wishlistEmailTemplate`), sin requerir despliegues de código cuando Javier o Flor actualicen el texto del arsenal privado.
4. En pantalla, el formulario cambia sin recargar la página al mensaje de agradecimiento acordado (*"Gracias por registrarte, en unos minutos recibirás un correo electrónico con mi arsenal privado de herramientas y recursos"*) acompañado de dos acciones limpias: ir al **Video Matriz de YouTube** o volver al inicio de `tatuandolamente.ink`.

---

## 3. Flujo del Portal Privado `/admin` (Javier, Flor y Airen)

```mermaid
flowchart LR
  Login["Acceso /admin (UID Auth: Javier, Flor o Airen)"] --> Dashboard["Panel Minimalista Sin Contenedores"]
  Dashboard --> Analytics["Analíticas: Origen, Atención por Sección, Conversión, YouTube, Zonas/Fechas"]
  Dashboard --> Content["Gestor Vivo: Logo Video, Video Pilar, Video Matriz y Políticas de Cancelación"]
  Dashboard --> EmailEditor["Editor de Correo Automático del Wishlist (Resend)"]
  Dashboard --> Leads["Lista Wishlist Mentoría (Búsqueda + Exportar CSV/Excel)"]
  Dashboard --> Citas["Bandeja Valoraciones (Botón WhatsApp + Estatus)"]
```

### Detalle de Analíticas Útiles en `/admin`
- **Origen de visitas y conversión:** Desglose entre Instagram (`?ref=ig`), WhatsApp (`?ref=wa`), YouTube (`?ref=yt`), TikTok (`?ref=tt`) y acceso directo, mostrando un módulo de **enlaces listos para copiar**.
- **Mapa de atención por sección:** Tiempo promedio que pasa cada usuario en `Hero/Mandala`, `Video Pilar`, `Valoración de Tatuaje` y `Cierre Wishlist`, más duración promedio dibujando en el mandala.
- **Embudo de conversión:** Visitas totales frente a registros de Mentoría y solicitudes de Valoración de Tatuaje.
- **Rendimiento de YouTube:** Clics al Video Pilar, clics al canal y registros generados por video activo.
- **Inteligencia de Tatuajes:** Zonas del cuerpo más solicitadas (`lugarCuerpoNormalizado`) y distribución de fechas tentativas (`fechaTentativa`).

---

## 4. Transición hacia Fases III–V (Paideia, Praxis y Telos)

```mermaid
flowchart LR
  V1["V1: Suscriptor Wishlist Mentoría"] -->|"V3 Invitación / Acceso"| Auth["Cuenta Participante (users/uid)"]
  Auth -->|"Vincula linkedWishlistId"| Portal["Portal /portal"]
  Portal --> Manuales["Manuales de Implementación (Paideia)"]
  Manuales --> Modulos["Módulos en Video + Recursos"]
  Modulos -->|"Progreso en tiempo real"| Progreso["Barra de Avance por Módulo (Praxis / Telos)"]
```
