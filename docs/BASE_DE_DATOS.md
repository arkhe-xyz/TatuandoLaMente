# Arquitectura de Base de Datos — Cloud Firestore (V1 → V5)

La base de datos en **Cloud Firestore** está diseñada desde el primer día bajo la cuenta asignada (`kristhinaperezh@gmail.com`) para operar **Fase I — Arkhé (V1)** con ligereza y escalar sin migraciones destructivas hacia **Mentoría y Manuales de Implementación (Fases III–V)**.

---

## 1. Mapa de Colecciones (Activas en V1 y Reservadas V3–V5)

```mermaid
erDiagram
  USERS ||--o{ INSCRIPCIONES : "V3-V5 participa"
  USERS ||--o{ PROGRESO_MODULOS : "V4 avanza"
  WISHLIST_MENTORIA }o--o| USERS : "V3 convierte por UID"
  MANUALES_IMPLEMENTACION ||--|{ MODULOS : "V3 contiene"
  MANUALES_IMPLEMENTACION ||--o{ INSCRIPCIONES : "V3 habilita"
  MODULOS ||--o{ PROGRESO_MODULOS : "V4 registra"
  ANALYTICS_SESSIONS ||--o{ ANALYTICS_EVENTS : "V1 mide"
  SITE_CONFIG ||--o{ WISHLIST_MENTORIA : "V1 vincula Video Pilar"
```

---

## 2. Colecciones Activas en Fase I — Arkhé (V1)

### 2.1 `site_config/landing` (Documento único de configuración viva)
Centraliza los videos dinámicos, la plantilla editable del correo del Wishlist y las políticas legales.

```typescript
export interface SiteConfigLanding {
  logoVideoUrl: string;
  videoPilarUrl: string;
  videoPilarId: string;
  videoPilarTitle: string;
  videoMatrizUrl: string;
  videoMatrizTitle: string;
  thankYouHeadline: string;
  thankYouMessage: string;
  wishlistEmailTemplate: {
    subject: string;
    greeting: string;
    bodyParagraphs: string[];
    ctaLabel: string;
    ctaUrl: string;
    updatedAt: FirebaseFirestore.Timestamp;
    updatedByUid: string;
  };
  cancellationPolicyMarkdown: string;
  privacyUpdatedAt: FirebaseFirestore.Timestamp;
  termsUpdatedAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
}
```

### 2.2 `users/{uid}` (Identidad unificada V1 → V5)
Clave primaria basada en `uid` de Firebase Authentication para que Javier pueda cambiar su correo sin perder historial ni permisos.

```typescript
export type UserRole = "admin" | "participante";

export interface AppUser {
  uid: string;
  displayName: string; // "Javier Carrillo", "Flor", "Airen"
  email: string;       // Editable sin alterar uid ni rol
  role: UserRole;
  active: boolean;
  linkedWishlistId?: string; // Puente V3 cuando un suscriptor entra a Mentoría
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
}
```

### 2.3 `wishlist_mentoria/{docId}` (Embudo exclusivo Mentoría)
Registra únicamente correo electrónico y metadatos de atribución para análisis y futura conversión a participante de la Mentoría.

```typescript
export type TrafficSource = "ig" | "wa" | "yt" | "tt" | "direct" | "other";

export interface WishlistMentoriaEntry {
  id: string;
  email: string;                    // Normalizado en minúsculas
  source: TrafficSource;
  utmCampaign?: string;
  referrerDomain?: string;
  sessionId: string;
  videoPilarIdAtSignup: string;     // Permite medir qué video convierte más
  welcomeEmailStatus: "pending" | "sent" | "failed";
  welcomeEmailSentAt?: FirebaseFirestore.Timestamp;
  // Campos puente reservados para V3–V5:
  convertedToMemberUid?: string | null;
  convertedAt?: FirebaseFirestore.Timestamp | null;
  createdAt: FirebaseFirestore.Timestamp;
}
```

### 2.4 `valoraciones_tatuaje/{docId}` (Embudo exclusivo Tatuajes — SIN CORREO)
Regla estricta: **esta colección nunca almacena correo electrónico**. Solo captura los 5 campos acordados con Javier y el control de seguimiento.

```typescript
export type ValoracionStatus = "nuevo" | "contactado" | "agendado" | "cerrado";

export interface ValoracionTatuajeEntry {
  id: string;
  nombre: string;
  telefono: string;                 // Usado para enlace directo a WhatsApp en /admin
  fechaTentativa: string;           // ISO YYYY-MM-DD (validado <= hoy + 7 días)
  lugarCuerpo: string;              // Ej. "Antebrazo", "Manga completa", "Espalda"
  lugarCuerpoNormalizado: string;   // Normalizado para gráfica de analítica
  descripcionIdea: string;
  source: TrafficSource;
  sessionId: string;
  status: ValoracionStatus;
  adminNotes?: string;
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
}
```

### 2.5 `analytics_sessions/{sessionId}`, `analytics_events/{eventId}` y `analytics_daily/{YYYY-MM-DD}`
Permite mostrar métricas rápidas en `/admin` sin sobrecargar lecturas de Firestore.

```typescript
export type SectionKey =
  | "hero_mandala"
  | "video_pilar"
  | "valoracion_tatuaje"
  | "cierre_wishlist";

export interface AnalyticsSession {
  sessionId: string;
  source: TrafficSource;
  referrerRaw?: string;
  deviceType: "mobile" | "desktop";
  sectionDurationsMs: Record<SectionKey, number>;
  mandalaDrawMs: number;
  mandalaSymmetryUsed: number[];    // Ej. [6, 8] (rango 5-9)
  mandalaClearedCount: number;
  clickedVideoPilar: boolean;
  clickedYoutubeChannel: boolean;
  clickedVideoMatriz: boolean;
  convertedWishlist: boolean;
  convertedValoracion: boolean;
  startedAt: FirebaseFirestore.Timestamp;
  lastHeartbeatAt: FirebaseFirestore.Timestamp;
}

export interface AnalyticsDailySummary {
  date: string; // YYYY-MM-DD
  visitsTotal: number;
  visitsBySource: Record<TrafficSource, number>;
  wishlistCount: number;
  valoracionesCount: number;
  videoPilarClicks: number;
  youtubeChannelClicks: number;
  totalSectionMs: Record<SectionKey, number>;
  totalMandalaDrawMs: number;
  bodyZoneCounts: Record<string, number>;
  tentativeDateCounts: Record<string, number>;
}
```

---

## 3. Colecciones Reservadas para Fases III–V (Paideia, Praxis y Telos)

Estas colecciones no se exponen en la UI de V1, pero quedan definidas desde hoy para garantizar compatibilidad directa con `users/{uid}` y `wishlist_mentoria/{docId}`:

### 3.1 `manuales_implementacion/{manualId}` y subcolección `modulos/{moduloId}` (Fase III — Paideia)

```typescript
export interface ManualImplementacion {
  id: string;
  slug: string;
  title: string;                    // Sin usar vocabulario prohibido
  subtitle: string;
  description: string;
  orderIndex: number;
  published: boolean;
  totalModules: number;
  createdByUid: string;
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
}

export interface ManualModulo {
  id: string;
  manualId: string;
  title: string;
  summary: string;
  orderIndex: number;
  videoProvider: "mux" | "bunny" | "vimeo" | "youtube";
  videoAssetId: string;
  durationSeconds: number;
  resources: Array<{ label: string; url: string }>;
  published: boolean;
}
```

### 3.2 `inscripciones/{uid}_{manualId}` y `progreso_modulos/{uid}_{moduloId}` (Fase IV — Praxis)

```typescript
export interface InscripcionMentoria {
  id: string; // `${uid}_${manualId}`
  uid: string;
  manualId: string;
  status: "activo" | "pausado" | "completado";
  completedModulesCount: number;
  totalModulesCount: number;
  progressPercent: number;          // 0 a 100
  enrolledAt: FirebaseFirestore.Timestamp;
  lastActivityAt: FirebaseFirestore.Timestamp;
}

export interface ProgresoModulo {
  id: string; // `${uid}_${moduloId}`
  uid: string;
  manualId: string;
  moduloId: string;
  completed: boolean;
  watchedSeconds: number;
  lastPositionSeconds: number;
  completedAt?: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
}
```

---

## 4. Índices Compuestos y Seguridad

- **Índices previstos (`firestore.indexes.json`):**
  - `wishlist_mentoria`: `(source ASC, createdAt DESC)` y `(email ASC)`.
  - `valoraciones_tatuaje`: `(status ASC, createdAt DESC)` y `(fechaTentativa ASC, createdAt DESC)`.
  - `progreso_modulos` (V4): `(uid ASC, manualId ASC, completed ASC)`.
- **Reglas de Seguridad (`firestore.rules`):**
  - La creación y revisión formal de `firestore.rules` se delegará al subagente especialista `firestore-rules-author` antes de desplegar a producción.
  - Ninguna colección con datos personales (`wishlist_mentoria`, `valoraciones_tatuaje`, `users`) será legible públicamente desde el cliente; las lecturas administrativas requerirán `request.auth != null` y verificación de rol `admin` mediante documento `users/{uid}` o Custom Claims.
  - Todo registro público desde la landing se validará en servidor (`/api/wishlist`, `/api/valoracion`, `/api/analytics`) mediante Firebase Admin SDK.
