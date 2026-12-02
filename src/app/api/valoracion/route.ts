import { NextResponse } from "next/server";
import { createValoracionEntry } from "@/lib/db/valoracionRepo";
import { markSessionConversion } from "@/lib/db/analyticsRepo";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import {
  assertJsonBodySize,
  InvalidJsonError,
  PayloadTooLargeError,
} from "@/lib/security/sanitize";
import { valoracionSubmitSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`valoracion:${ip}`, 6, 10 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: "Demasiadas solicitudes. Intenta nuevamente en unos minutos.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await assertJsonBodySize(request, 16_384);
    const parsed = valoracionSubmitSchema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }

      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ?? "Revisa los campos del formulario.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const { entry } = await createValoracionEntry(parsed.data);
    await markSessionConversion(parsed.data.sessionId, "valoracion");

    return NextResponse.json(
      {
        ok: true,
        id: entry.id,
        fechaTentativa: parsed.data.fechaTentativa,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 413 });
    }
    if (err instanceof InvalidJsonError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { ok: false, error: "Error al procesar tu solicitud de valoración." },
      { status: 500 }
    );
  }
}
