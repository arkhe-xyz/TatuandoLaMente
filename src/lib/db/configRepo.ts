import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import type {
  PublicSiteConfigLanding,
  SiteConfigLanding,
} from "@/lib/types/domain";
import type { SiteConfigUpdateInput } from "@/lib/validation/schemas";

const DEFAULT_CANCELLATION_POLICY = [
  "Las citas de valoración y tatuaje confirmadas requieren aviso con al menos 48 horas de anticipación para reprogramar sin perder prioridad en agenda.",
  "La disponibilidad en línea está limitada a una ventana máxima de 7 días hacia adelante para mantener atención directa y personalizada.",
  "En caso de inasistencia sin previo aviso, será necesario iniciar una nueva solicitud de valoración.",
].join("\n\n");

const CACHE_TTL_MS = 30_000;
let cachedConfig: { value: SiteConfigLanding; expiresAt: number } | null = null;

function toIsoString(val: unknown, fallback: string): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === "string" && val.length > 0) return val;
  return fallback;
}

export function extractYouTubeId(url: string): string {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace("/", "").split("/")[0] ?? "";
    }
    const vParam = parsed.searchParams.get("v");
    if (vParam) return vParam;
    const segments = parsed.pathname.split("/").filter(Boolean);
    const embedIdx = segments.indexOf("embed");
    if (embedIdx !== -1 && segments[embedIdx + 1]) {
      return segments[embedIdx + 1];
    }
    const shortsIdx = segments.indexOf("shorts");
    if (shortsIdx !== -1 && segments[shortsIdx + 1]) {
      return segments[shortsIdx + 1];
    }
  } catch {
    return "";
  }
  return "";
}

export function getDefaultLandingConfig(): SiteConfigLanding {
  const nowIso = new Date().toISOString();
  return {
    logoVideoUrl: "",
    videoPilarUrl: "",
    videoPilarId: "",
    videoPilarTitle: "Qué encontrarás dentro de la Mentoría",
    youtubeChannelUrl: "https://www.youtube.com",
    videoMatrizUrl: "",
    videoMatrizTitle: "Video Matriz — Tatuando La Mente",
    thankYouHeadline: "Gracias por registrarte",
    thankYouMessage:
      "Gracias por registrarte, en unos minutos recibirás un correo electrónico con mi arsenal privado de herramientas y recursos.",
    socialLinks: {
      instagram: "https://www.instagram.com",
      youtube: "https://www.youtube.com",
      tiktok: "https://www.tiktok.com",
    },
    wishlistEmailTemplate: {
      subject: "Bienvenido al Wishlist de Tatuando La Mente",
      greeting: "Hola,",
      bodyParagraphs: [
        "Gracias por registrarte a la Mentoría de Tatuando La Mente.",
        "Aquí tienes acceso a mi arsenal privado de herramientas y recursos.",
      ],
      ctaLabel: "Ver Video Matriz",
      ctaUrl: "https://tatuandolamente.ink",
      updatedAt: nowIso,
      updatedByUid: "system-default",
    },
    wishlistCategories: ["General", "Prioritario", "VIP"],
    cancellationPolicyMarkdown: DEFAULT_CANCELLATION_POLICY,
    updatedAt: nowIso,
  };
}

function mergeWithDefaults(raw: Record<string, unknown>): SiteConfigLanding {
  const defaults = getDefaultLandingConfig();
  const rawSocial =
    raw.socialLinks && typeof raw.socialLinks === "object"
      ? (raw.socialLinks as Record<string, unknown>)
      : {};
  const rawEmail =
    raw.wishlistEmailTemplate && typeof raw.wishlistEmailTemplate === "object"
      ? (raw.wishlistEmailTemplate as Record<string, unknown>)
      : {};

  const videoPilarUrl =
    typeof raw.videoPilarUrl === "string"
      ? raw.videoPilarUrl
      : defaults.videoPilarUrl;
  const videoPilarId =
    extractYouTubeId(videoPilarUrl) ||
    (typeof raw.videoPilarId === "string" ? raw.videoPilarId : "");

  const bodyParagraphs = Array.isArray(rawEmail.bodyParagraphs)
    ? rawEmail.bodyParagraphs.filter(
        (p): p is string => typeof p === "string" && p.trim().length > 0
      )
    : defaults.wishlistEmailTemplate.bodyParagraphs;

  return {
    logoVideoUrl:
      typeof raw.logoVideoUrl === "string"
        ? raw.logoVideoUrl
        : defaults.logoVideoUrl,
    videoPilarUrl,
    videoPilarId,
    videoPilarTitle:
      typeof raw.videoPilarTitle === "string" && raw.videoPilarTitle.trim()
        ? raw.videoPilarTitle
        : defaults.videoPilarTitle,
    youtubeChannelUrl:
      typeof raw.youtubeChannelUrl === "string"
        ? raw.youtubeChannelUrl
        : defaults.youtubeChannelUrl,
    videoMatrizUrl:
      typeof raw.videoMatrizUrl === "string"
        ? raw.videoMatrizUrl
        : defaults.videoMatrizUrl,
    videoMatrizTitle:
      typeof raw.videoMatrizTitle === "string" && raw.videoMatrizTitle.trim()
        ? raw.videoMatrizTitle
        : defaults.videoMatrizTitle,
    thankYouHeadline:
      typeof raw.thankYouHeadline === "string" && raw.thankYouHeadline.trim()
        ? raw.thankYouHeadline
        : defaults.thankYouHeadline,
    thankYouMessage:
      typeof raw.thankYouMessage === "string" && raw.thankYouMessage.trim()
        ? raw.thankYouMessage
        : defaults.thankYouMessage,
    socialLinks: {
      instagram:
        typeof rawSocial.instagram === "string"
          ? rawSocial.instagram
          : defaults.socialLinks.instagram,
      youtube:
        typeof rawSocial.youtube === "string"
          ? rawSocial.youtube
          : defaults.socialLinks.youtube,
      tiktok:
        typeof rawSocial.tiktok === "string"
          ? rawSocial.tiktok
          : defaults.socialLinks.tiktok,
    },
    wishlistEmailTemplate: {
      subject:
        typeof rawEmail.subject === "string" && rawEmail.subject.trim()
          ? rawEmail.subject
          : defaults.wishlistEmailTemplate.subject,
      greeting:
        typeof rawEmail.greeting === "string" && rawEmail.greeting.trim()
          ? rawEmail.greeting
          : defaults.wishlistEmailTemplate.greeting,
      bodyParagraphs:
        bodyParagraphs.length > 0
          ? bodyParagraphs
          : defaults.wishlistEmailTemplate.bodyParagraphs,
      ctaLabel:
        typeof rawEmail.ctaLabel === "string" && rawEmail.ctaLabel.trim()
          ? rawEmail.ctaLabel
          : defaults.wishlistEmailTemplate.ctaLabel,
      ctaUrl:
        typeof rawEmail.ctaUrl === "string"
          ? rawEmail.ctaUrl
          : defaults.wishlistEmailTemplate.ctaUrl,
      updatedAt: toIsoString(
        rawEmail.updatedAt,
        defaults.wishlistEmailTemplate.updatedAt
      ),
      updatedByUid:
        typeof rawEmail.updatedByUid === "string"
          ? rawEmail.updatedByUid
          : defaults.wishlistEmailTemplate.updatedByUid,
    },
    wishlistCategories:
      Array.isArray(raw.wishlistCategories) && raw.wishlistCategories.length > 0
        ? raw.wishlistCategories.filter(
            (c): c is string => typeof c === "string" && c.trim().length > 0
          )
        : defaults.wishlistCategories,
    cancellationPolicyMarkdown:
      typeof raw.cancellationPolicyMarkdown === "string" &&
      raw.cancellationPolicyMarkdown.trim()
        ? raw.cancellationPolicyMarkdown
        : defaults.cancellationPolicyMarkdown,
    updatedAt: toIsoString(raw.updatedAt, defaults.updatedAt),
  };
}

export async function getLandingConfig(
  options?: { bypassCache?: boolean }
): Promise<SiteConfigLanding> {
  if (
    !options?.bypassCache &&
    cachedConfig &&
    cachedConfig.expiresAt > Date.now()
  ) {
    return cachedConfig.value;
  }

  try {
    const adminDb = getAdminDb();
    if (!adminDb) {
      return getDefaultLandingConfig();
    }

    const snap = await adminDb.collection("site_config").doc("landing").get();
    const resolved = snap.exists
      ? mergeWithDefaults((snap.data() ?? {}) as Record<string, unknown>)
      : getDefaultLandingConfig();

    cachedConfig = {
      value: resolved,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };
    return resolved;
  } catch {
    return getDefaultLandingConfig();
  }
}

export async function getPublicLandingConfig(): Promise<PublicSiteConfigLanding> {
  const full = await getLandingConfig();
  const { wishlistEmailTemplate: _omitted, ...publicConfig } = full;
  return publicConfig;
}

export async function updateLandingConfig(
  patch: SiteConfigUpdateInput,
  updatedByUid: string
): Promise<SiteConfigLanding> {
  const adminDb = getAdminDb();
  if (!adminDb) {
    throw new Error("Cloud Firestore no está configurado en el servidor.");
  }

  const current = await getLandingConfig({ bypassCache: true });
  const nowServer = FieldValue.serverTimestamp();
  const nextVideoPilarUrl = patch.videoPilarUrl ?? current.videoPilarUrl;

  const nextPayload: Record<string, unknown> = {
    logoVideoUrl: patch.logoVideoUrl ?? current.logoVideoUrl,
    videoPilarUrl: nextVideoPilarUrl,
    videoPilarId: extractYouTubeId(nextVideoPilarUrl),
    videoPilarTitle: patch.videoPilarTitle ?? current.videoPilarTitle,
    youtubeChannelUrl: patch.youtubeChannelUrl ?? current.youtubeChannelUrl,
    videoMatrizUrl: patch.videoMatrizUrl ?? current.videoMatrizUrl,
    videoMatrizTitle: patch.videoMatrizTitle ?? current.videoMatrizTitle,
    thankYouHeadline: patch.thankYouHeadline ?? current.thankYouHeadline,
    thankYouMessage: patch.thankYouMessage ?? current.thankYouMessage,
    socialLinks: patch.socialLinks ?? current.socialLinks,
    wishlistCategories:
      patch.wishlistCategories ?? current.wishlistCategories,
    cancellationPolicyMarkdown:
      patch.cancellationPolicyMarkdown ?? current.cancellationPolicyMarkdown,
    updatedAt: nowServer,
  };

  if (patch.wishlistEmailTemplate) {
    nextPayload.wishlistEmailTemplate = {
      ...patch.wishlistEmailTemplate,
      updatedAt: nowServer,
      updatedByUid,
    };
  } else {
    nextPayload.wishlistEmailTemplate = current.wishlistEmailTemplate;
  }

  await adminDb
    .collection("site_config")
    .doc("landing")
    .set(nextPayload, { merge: true });

  cachedConfig = null;
  return getLandingConfig({ bypassCache: true });
}
