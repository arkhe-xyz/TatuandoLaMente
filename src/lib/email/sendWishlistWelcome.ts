import { Resend } from "resend";
import { escapeHtml } from "@/lib/security/sanitize";
import type { WishlistEmailTemplate } from "@/lib/types/domain";

export interface BrandedEmailPayload {
  subject: string;
  greeting: string;
  bodyParagraphs: string[];
  ctaLabel?: string;
  ctaUrl?: string;
}

function getSafeCtaUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // Fallback below
  }
  return "https://tatuandolamente.ink";
}

function buildWishlistEmailHtml(template: BrandedEmailPayload): string {
  const greeting = escapeHtml(template.greeting);
  const paragraphs = template.bodyParagraphs
    .map(
      (p) =>
        `<p style="margin:0 0 16px 0;font-size:15px;line-height:1.65;color:#E6E8E6;">${escapeHtml(p)}</p>`
    )
    .join("");
  const hasCta = Boolean(template.ctaLabel && template.ctaLabel.trim().length > 0);
  const ctaLabel = hasCta ? escapeHtml(template.ctaLabel ?? "") : "";
  const ctaUrl = hasCta ? escapeHtml(getSafeCtaUrl(template.ctaUrl ?? "")) : "";
  const ctaBlock = hasCta
    ? `<div style="padding-top:16px;">
                  <a href="${ctaUrl}" style="display:inline-block;background-color:#D0972E;color:#080908;text-decoration:none;font-size:14px;font-weight:600;padding:14px 26px;letter-spacing:0.03em;">${ctaLabel}</a>
                </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(template.subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#080908;color:#E6E8E6;font-family:Figtree,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#080908;padding:40px 20px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;text-align:left;">
            <tr>
              <td style="padding-bottom:24px;border-bottom:1px solid rgba(208,151,46,0.30);">
                <span style="font-size:12px;letter-spacing:0.22em;color:#D0972E;text-transform:uppercase;">TATUANDO LA MENTE · MENTORÍA</span>
              </td>
            </tr>
            <tr>
              <td style="padding-top:32px;padding-bottom:28px;">
                <p style="margin:0 0 18px 0;font-size:16px;font-weight:600;color:#E6E8E6;">${greeting}</p>
                ${paragraphs}
                ${ctaBlock}
              </td>
            </tr>
            <tr>
              <td style="padding-top:24px;border-top:1px solid rgba(230,232,230,0.16);font-size:12px;line-height:1.6;color:rgba(230,232,230,0.72);">
                Javier Carrillo · tatuandolamente.ink<br />
                Para darte de baja o solicitar la eliminación de tu correo, escribe a javiercarrillo90.2026@gmail.com.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildWishlistEmailText(template: BrandedEmailPayload): string {
  const hasCta = Boolean(template.ctaLabel && template.ctaLabel.trim().length > 0);
  const safeUrl = hasCta ? getSafeCtaUrl(template.ctaUrl ?? "") : "";
  return [
    template.greeting,
    "",
    ...template.bodyParagraphs,
    ...(hasCta ? ["", `${template.ctaLabel}: ${safeUrl}`] : []),
    "",
    "Javier Carrillo — Tatuando La Mente (tatuandolamente.ink)",
    "Para darte de baja o solicitar la eliminación de tu correo, escribe a javiercarrillo90.2026@gmail.com.",
  ].join("\n");
}

export async function sendCustomBrandedEmail(
  toEmail: string,
  payload: BrandedEmailPayload
): Promise<"pending" | "sent" | "failed"> {
  const apiKey = process.env.RESEND_API_KEY ?? "";
  if (!apiKey) {
    return "pending";
  }

  const fromEmail =
    process.env.RESEND_FROM_EMAIL ??
    "Javier Carrillo <onboarding@resend.dev>";

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      subject: payload.subject,
      html: buildWishlistEmailHtml(payload),
      text: buildWishlistEmailText(payload),
    });

    if (error) {
      return "failed";
    }
    return "sent";
  } catch {
    return "failed";
  }
}

export async function sendWishlistWelcome(
  toEmail: string,
  template: WishlistEmailTemplate
): Promise<"pending" | "sent" | "failed"> {
  return sendCustomBrandedEmail(toEmail, template);
}
