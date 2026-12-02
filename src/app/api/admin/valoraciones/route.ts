import { NextResponse } from "next/server";
import {
  listValoracionEntries,
  updateValoracionStatus,
} from "@/lib/db/valoracionRepo";
import { verifyAdminRequest } from "@/lib/firebase/authServer";
import {
  assertJsonBodySize,
  InvalidJsonError,
  PayloadTooLargeError,
} from "@/lib/security/sanitize";
import { valoracionAdminUpdateSchema } from "@/lib/validation/schemas";

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  const entries = await listValoracionEntries(500);
  return NextResponse.json({ ok: true, entries }, { status: 200 });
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

    const body = await assertJsonBodySize(request, 8_192);
    const parsed = valoracionAdminUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Datos inválidos al actualizar la valoración.",
        },
        { status: 400 }
      );
    }

    await updateValoracionStatus(
      parsed.data.id,
      parsed.data.status,
      parsed.data.adminNotes
    );

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 413 });
    }
    if (err instanceof InvalidJsonError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { ok: false, error: "No se pudo actualizar la valoración." },
      { status: 500 }
    );
  }
}
