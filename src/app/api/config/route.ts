import { NextResponse } from "next/server";
import {
  getLandingConfig,
  getPublicLandingConfig,
  updateLandingConfig,
} from "@/lib/db/configRepo";
import { verifyAdminRequest } from "@/lib/firebase/authServer";
import {
  assertJsonBodySize,
  InvalidJsonError,
  PayloadTooLargeError,
} from "@/lib/security/sanitize";
import { siteConfigUpdateSchema } from "@/lib/validation/schemas";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader) {
    const auth = await verifyAdminRequest(request);
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: auth.error },
        { status: auth.status }
      );
    }
    const fullConfig = await getLandingConfig({ bypassCache: true });
    return NextResponse.json({ ok: true, config: fullConfig }, { status: 200 });
  }

  const publicConfig = await getPublicLandingConfig();
  return NextResponse.json({ ok: true, config: publicConfig }, { status: 200 });
}

export async function PATCH(request: Request) {
  try {
    const auth = await verifyAdminRequest(request);
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: auth.error },
        { status: auth.status }
      );
    }

    const body = await assertJsonBodySize(request, 65_536);
    const parsed = siteConfigUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Configuración inválida o con caracteres no permitidos.",
        },
        { status: 400 }
      );
    }

    const updated = await updateLandingConfig(parsed.data, auth.uid);
    return NextResponse.json({ ok: true, config: updated }, { status: 200 });
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 413 });
    }
    if (err instanceof InvalidJsonError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { ok: false, error: "Error al actualizar la configuración del sitio." },
      { status: 500 }
    );
  }
}
