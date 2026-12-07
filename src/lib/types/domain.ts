export type UserRole = "admin" | "participante";

export type TrafficSource = "ig" | "wa" | "yt" | "tt" | "direct" | "other";

export type ValoracionStatus = "nuevo" | "contactado" | "agendado" | "cerrado";

export type SectionKey =
  | "hero_mandala"
  | "video_pilar"
  | "valoracion_tatuaje"
  | "cierre_wishlist";

export interface WishlistEmailTemplate {
  subject: string;
  greeting: string;
  bodyParagraphs: string[];
  ctaLabel: string;
  ctaUrl: string;
  updatedAt: string;
  updatedByUid: string;
}

export interface SiteConfigLanding {
  logoVideoUrl: string;
  videoPilarUrl: string;
  videoPilarId: string;
  videoPilarTitle: string;
  youtubeChannelUrl: string;
  videoMatrizUrl: string;
  videoMatrizTitle: string;
  thankYouHeadline: string;
  thankYouMessage: string;
  socialLinks: {
    instagram: string;
    youtube: string;
    tiktok: string;
  };
  wishlistEmailTemplate: WishlistEmailTemplate;
  wishlistCategories?: string[];
  cancellationPolicyMarkdown: string;
  updatedAt: string;
}

export interface EmailSequenceStep {
  id: string;
  orderIndex: number;
  delayDays: number;
  enabled: boolean;
  subject: string;
  greeting: string;
  bodyParagraphs: string[];
  ctaLabel: string;
  ctaUrl: string;
  updatedAt: string;
  updatedByUid: string;
}

export interface BulkEmailCampaign {
  id: string;
  targetType: "all" | "categories";
  categories: string[];
  subject: string;
  greeting: string;
  bodyParagraphs: string[];
  ctaLabel: string;
  ctaUrl: string;
  status: "draft" | "scheduled" | "processing" | "sent" | "failed";
  scheduledFor?: string | null;
  sentAt?: string | null;
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  createdByUid: string;
  createdAt: string;
}

export type PublicSiteConfigLanding = Omit<
  SiteConfigLanding,
  "wishlistEmailTemplate"
>;

export interface AppUser {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  active: boolean;
  linkedWishlistId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WishlistMentoriaEntry {
  id: string;
  email: string;
  source: TrafficSource;
  utmCampaign?: string;
  referrerDomain?: string;
  sessionId: string;
  videoPilarIdAtSignup: string;
  welcomeEmailStatus: "pending" | "sent" | "failed";
  welcomeEmailSentAt?: string;
  category?: string;
  sequenceSentStepIds?: string[];
  convertedToMemberUid?: string | null;
  convertedAt?: string | null;
  createdAt: string;
}

export interface ValoracionTatuajeEntry {
  id: string;
  nombre: string;
  telefono: string;
  fechaTentativa: string;
  lugarCuerpo: string;
  lugarCuerpoNormalizado: string;
  descripcionIdea: string;
  source: TrafficSource;
  sessionId: string;
  status: ValoracionStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsSession {
  sessionId: string;
  source: TrafficSource;
  referrerRaw?: string;
  deviceType: "mobile" | "desktop";
  sectionDurationsMs: Record<SectionKey, number>;
  mandalaDrawMs: number;
  mandalaSymmetryUsed: number[];
  mandalaClearedCount: number;
  clickedVideoPilar: boolean;
  clickedYoutubeChannel: boolean;
  clickedVideoMatriz: boolean;
  convertedWishlist: boolean;
  convertedValoracion: boolean;
  startedAt: string;
  lastHeartbeatAt: string;
}

// Tipos reservados para Fases III–V (Paideia, Praxis y Telos)
export interface ManualImplementacion {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  orderIndex: number;
  published: boolean;
  totalModules: number;
  createdByUid: string;
  createdAt: string;
  updatedAt: string;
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

export interface InscripcionMentoria {
  id: string;
  uid: string;
  manualId: string;
  status: "activo" | "pausado" | "completado";
  completedModulesCount: number;
  totalModulesCount: number;
  progressPercent: number;
  enrolledAt: string;
  lastActivityAt: string;
}

export interface ProgresoModulo {
  id: string;
  uid: string;
  manualId: string;
  moduloId: string;
  completed: boolean;
  watchedSeconds: number;
  lastPositionSeconds: number;
  completedAt?: string;
  updatedAt: string;
}
