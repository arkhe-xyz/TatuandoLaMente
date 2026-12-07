import { z } from "zod";

const NO_CONTROL_OR_HTML_RE = /^[^\x00-\x08\x0B\x0C\x0E-\x1F\x7F<>]*$/;
const SAFE_NAME_RE = /^[\p{L}\p{M}\s'.-]+$/u;
const SAFE_BODY_ZONE_RE = /^[\p{L}\p{M}\p{N}\s.,()/-]+$/u;
const SAFE_SESSION_ID_RE = /^[A-Za-z0-9_-]{4,128}$/;
const SAFE_UTM_RE = /^[A-Za-z0-9_.-]{0,80}$/;

const safeHttpsUrlSchema = z
  .string()
  .trim()
  .max(500, "La URL excede el máximo de 500 caracteres.")
  .refine(
    (val) => {
      if (val === "") return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "La URL debe comenzar con https:// válido." }
  );

export const trafficSourceSchema = z.enum([
  "ig",
  "wa",
  "yt",
  "tt",
  "direct",
  "other",
]);

export const sectionKeySchema = z.enum([
  "hero_mandala",
  "video_pilar",
  "valoracion_tatuaje",
  "cierre_wishlist",
]);

function formatIsoDateLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getAllowedValuationDateRange(now: Date = new Date()): {
  minDate: string;
  maxDate: string;
} {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  return {
    minDate: formatIsoDateLocal(start),
    maxDate: formatIsoDateLocal(end),
  };
}

export const wishlistSubmitSchema = z
  .object({
    email: z
      .string({ required_error: "Ingresa tu correo electrónico." })
      .trim()
      .max(254, "El correo no puede superar 254 caracteres.")
      .toLowerCase()
      .regex(
        NO_CONTROL_OR_HTML_RE,
        "El correo contiene caracteres no permitidos."
      )
      .email("Ingresa un correo electrónico válido."),
    source: trafficSourceSchema.optional().default("direct"),
    sessionId: z
      .string()
      .trim()
      .refine((val) => val === "" || SAFE_SESSION_ID_RE.test(val), {
        message: "Identificador de sesión inválido.",
      })
      .optional()
      .default(""),
    utmCampaign: z
      .string()
      .trim()
      .regex(SAFE_UTM_RE, "Campaña inválida.")
      .optional(),
    referrerDomain: z
      .string()
      .trim()
      .max(200, "Referrer demasiado largo.")
      .regex(NO_CONTROL_OR_HTML_RE, "Referrer con caracteres no permitidos.")
      .optional(),
  })
  .strict();

export const valoracionSubmitSchema = z
  .object({
    nombre: z
      .string({ required_error: "Ingresa tu nombre." })
      .trim()
      .min(2, "El nombre debe tener al menos 2 caracteres.")
      .max(80, "El nombre no puede superar 80 caracteres.")
      .regex(
        SAFE_NAME_RE,
        "El nombre contiene caracteres no permitidos."
      ),
    telefono: z
      .string({ required_error: "Ingresa tu teléfono." })
      .trim()
      .min(7, "Ingresa un número de teléfono válido.")
      .max(20, "El teléfono no puede superar 20 caracteres.")
      .regex(
        /^[+\d\s()-]{7,20}$/,
        "Usa únicamente números y símbolos telefónicos válidos."
      ),
    fechaTentativa: z
      .string({ required_error: "Selecciona una fecha tentativa." })
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Formato de fecha inválido."),
    lugarCuerpo: z
      .string({ required_error: "Indica el lugar del cuerpo." })
      .trim()
      .min(2, "Especifica el lugar del cuerpo.")
      .max(80, "El lugar del cuerpo no puede superar 80 caracteres.")
      .regex(
        SAFE_BODY_ZONE_RE,
        "El lugar del cuerpo contiene caracteres no permitidos."
      ),
    descripcionIdea: z
      .string({ required_error: "Describe tu idea de tatuaje." })
      .trim()
      .min(20, "Describe tu idea con mayor detalle (mínimo 20 caracteres).")
      .max(1200, "La descripción supera el límite permitido de 1200 caracteres.")
      .regex(
        NO_CONTROL_OR_HTML_RE,
        "La descripción contiene caracteres o etiquetas no permitidas (< o >)."
      ),
    source: trafficSourceSchema.optional().default("direct"),
    sessionId: z
      .string()
      .trim()
      .refine((val) => val === "" || SAFE_SESSION_ID_RE.test(val), {
        message: "Identificador de sesión inválido.",
      })
      .optional()
      .default(""),
  })
  .strict()
  .superRefine((data, ctx) => {
    const { minDate, maxDate } = getAllowedValuationDateRange();
    if (data.fechaTentativa < minDate || data.fechaTentativa > maxDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["fechaTentativa"],
        message: `La fecha tentativa debe estar entre ${minDate} y ${maxDate} (máximo 1 semana hacia adelante).`,
      });
    }
  });

export const analyticsEventSchema = z
  .object({
    sessionId: z
      .string()
      .trim()
      .regex(SAFE_SESSION_ID_RE, "Sesión inválida."),
    source: trafficSourceSchema.optional().default("direct"),
    referrerRaw: z
      .string()
      .trim()
      .max(300)
      .regex(NO_CONTROL_OR_HTML_RE)
      .optional(),
    deviceType: z.enum(["mobile", "desktop"]).optional().default("desktop"),
    sectionDurationsMs: z
      .object({
        hero_mandala: z.number().min(0).max(86_400_000).default(0),
        video_pilar: z.number().min(0).max(86_400_000).default(0),
        valoracion_tatuaje: z.number().min(0).max(86_400_000).default(0),
        cierre_wishlist: z.number().min(0).max(86_400_000).default(0),
      })
      .strict()
      .optional(),
    mandalaDrawMs: z.number().min(0).max(86_400_000).optional(),
    mandalaSymmetryUsed: z
      .array(z.number().int().min(5).max(9))
      .max(5)
      .optional(),
    mandalaClearedCount: z.number().int().min(0).max(1000).optional(),
    eventName: z
      .enum([
        "session_heartbeat",
        "video_pilar_click",
        "youtube_channel_click",
        "video_matriz_click",
      ])
      .optional()
      .default("session_heartbeat"),
  })
  .strict();

export const siteConfigUpdateSchema = z
  .object({
    logoVideoUrl: safeHttpsUrlSchema.optional(),
    videoPilarUrl: safeHttpsUrlSchema.optional(),
    videoPilarTitle: z
      .string()
      .trim()
      .min(2)
      .max(140)
      .regex(NO_CONTROL_OR_HTML_RE)
      .optional(),
    youtubeChannelUrl: safeHttpsUrlSchema.optional(),
    videoMatrizUrl: safeHttpsUrlSchema.optional(),
    videoMatrizTitle: z
      .string()
      .trim()
      .min(2)
      .max(140)
      .regex(NO_CONTROL_OR_HTML_RE)
      .optional(),
    thankYouHeadline: z
      .string()
      .trim()
      .min(2)
      .max(120)
      .regex(NO_CONTROL_OR_HTML_RE)
      .optional(),
    thankYouMessage: z
      .string()
      .trim()
      .min(5)
      .max(400)
      .regex(NO_CONTROL_OR_HTML_RE)
      .optional(),
    socialLinks: z
      .object({
        instagram: safeHttpsUrlSchema,
        youtube: safeHttpsUrlSchema,
        tiktok: safeHttpsUrlSchema,
      })
      .strict()
      .optional(),
    wishlistEmailTemplate: z
      .object({
        subject: z
          .string()
          .trim()
          .min(2)
          .max(140)
          .regex(NO_CONTROL_OR_HTML_RE),
        greeting: z
          .string()
          .trim()
          .min(1)
          .max(80)
          .regex(NO_CONTROL_OR_HTML_RE),
        bodyParagraphs: z
          .array(
            z
              .string()
              .trim()
              .min(1)
              .max(600)
              .regex(NO_CONTROL_OR_HTML_RE)
          )
          .min(1)
          .max(8),
        ctaLabel: z
          .string()
          .trim()
          .min(2)
          .max(60)
          .regex(NO_CONTROL_OR_HTML_RE),
        ctaUrl: safeHttpsUrlSchema,
      })
      .strict()
      .optional(),
    cancellationPolicyMarkdown: z
      .string()
      .trim()
      .min(10)
      .max(6000)
      .regex(NO_CONTROL_OR_HTML_RE)
      .optional(),
    wishlistCategories: z
      .array(
        z
          .string()
          .trim()
          .min(1)
          .max(40)
          .regex(NO_CONTROL_OR_HTML_RE, "Categoría con caracteres no permitidos.")
      )
      .min(1)
      .max(15)
      .optional(),
  })
  .strict();

export const wishlistCategoryUpdateSchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9_-]{1,128}$/, "Identificador inválido."),
    category: z
      .string()
      .trim()
      .min(1, "La categoría no puede estar vacía.")
      .max(40, "La categoría no puede superar 40 caracteres.")
      .regex(NO_CONTROL_OR_HTML_RE, "Categoría con caracteres no permitidos."),
  })
  .strict();

export const emailSequenceStepInputSchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9_-]{1,64}$/, "Identificador inválido.")
      .optional(),
    delayDays: z.number().int().min(1).max(365),
    enabled: z.boolean(),
    subject: z.string().trim().min(2).max(140).regex(NO_CONTROL_OR_HTML_RE),
    greeting: z.string().trim().min(1).max(80).regex(NO_CONTROL_OR_HTML_RE),
    bodyParagraphs: z
      .array(z.string().trim().min(1).max(600).regex(NO_CONTROL_OR_HTML_RE))
      .min(1)
      .max(8),
    ctaLabel: z.string().trim().max(60).regex(NO_CONTROL_OR_HTML_RE),
    ctaUrl: safeHttpsUrlSchema,
  })
  .strict();

export const bulkEmailCreateSchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9_-]{1,64}$/, "Identificador inválido.")
      .optional(),
    targetType: z.enum(["all", "categories"]),
    categories: z.array(z.string().trim().min(1).max(40)).max(15).default([]),
    subject: z.string().trim().min(2).max(140).regex(NO_CONTROL_OR_HTML_RE),
    greeting: z.string().trim().min(1).max(80).regex(NO_CONTROL_OR_HTML_RE),
    bodyParagraphs: z
      .array(z.string().trim().min(1).max(600).regex(NO_CONTROL_OR_HTML_RE))
      .min(1)
      .max(8),
    ctaLabel: z.string().trim().max(60).regex(NO_CONTROL_OR_HTML_RE),
    ctaUrl: safeHttpsUrlSchema,
    mode: z.enum(["draft", "send_now", "schedule"]),
    scheduledFor: z.string().trim().optional(),
  })
  .strict();

export const valoracionStatusSchema = z.enum([
  "nuevo",
  "contactado",
  "agendado",
  "cerrado",
]);

export const valoracionAdminUpdateSchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9_-]{1,128}$/, "Identificador inválido."),
    status: valoracionStatusSchema,
    adminNotes: z
      .string()
      .trim()
      .max(500, "Las notas no pueden superar 500 caracteres.")
      .regex(
        NO_CONTROL_OR_HTML_RE,
        "Las notas contienen caracteres no permitidos (< o >)."
      )
      .optional(),
  })
  .strict();

export const adminAccountEmailUpdateSchema = z
  .object({
    newEmail: z
      .string({ required_error: "Ingresa el nuevo correo electrónico." })
      .trim()
      .max(254, "El correo no puede superar 254 caracteres.")
      .toLowerCase()
      .regex(
        NO_CONTROL_OR_HTML_RE,
        "El correo contiene caracteres no permitidos."
      )
      .email("Ingresa un correo electrónico válido."),
  })
  .strict();

export type WishlistSubmitInput = z.infer<typeof wishlistSubmitSchema>;
export type ValoracionSubmitInput = z.infer<typeof valoracionSubmitSchema>;
export type AnalyticsEventInput = z.infer<typeof analyticsEventSchema>;
export type SiteConfigUpdateInput = z.infer<typeof siteConfigUpdateSchema>;
export type ValoracionAdminUpdateInput = z.infer<
  typeof valoracionAdminUpdateSchema
>;
export type AdminAccountEmailUpdateInput = z.infer<
  typeof adminAccountEmailUpdateSchema
>;
export type WishlistCategoryUpdateInput = z.infer<
  typeof wishlistCategoryUpdateSchema
>;
export type EmailSequenceStepInput = z.infer<
  typeof emailSequenceStepInputSchema
>;
export type BulkEmailCreateInput = z.infer<typeof bulkEmailCreateSchema>;
