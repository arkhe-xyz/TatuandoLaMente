import { NextResponse } from "next/server";
import { getLandingConfig } from "@/lib/db/configRepo";
import {
  createOrGetWishlistEntry,
  updateWishlistEmailStatus,
} from "@/lib/db/wishlistRepo";
import { markSessionConversion } from "@/lib/db/analyticsRepo";
import { sendWishlistWelcome } from "@/lib/email/sendWishlistWelcome";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import {
  assertJsonBodySize,
  InvalidJsonError,
  PayloadTooLargeError,
} from "@/lib/security/sanitize";
import { wishlistSubmitSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`wishlist:${ip}`, 8, 10 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: "Demasiados intentos. Intenta nuevamente en unos minutos.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await assertJsonBodySize(request, 8_192);
    const parsed = wishlistSubmitSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          ok: false,
          error: firstIssue?.message ?? "Datos inválidos para el Wishlist.",
        },
        { status: 400 }
      );
    }

    const config = await getLandingConfig();
    const { entry, alreadyRegistered } = await createOrGetWishlistEntry(
      parsed.data,
      config.videoPilarId
    );

    if (!alreadyRegistered) {
      const emailStatus = await sendWishlistWelcome(
        parsed.data.email,
        config.wishlistEmailTemplate
      );
      await updateWishlistEmailStatus(entry.id, emailStatus);
    }

    await markSessionConversion(parsed.data.sessionId, "wishlist");

    return NextResponse.json(
      {
        ok: true,
        email: parsed.data.email,
        alreadyRegistered,
      },
      { status: alreadyRegistered ? 200 : 201 }
    );
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 413 });
    }
    if (err instanceof InvalidJsonError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { ok: false, error: "Error al procesar el registro al Wishlist." },
      { status: 500 }
    );
  }
}
