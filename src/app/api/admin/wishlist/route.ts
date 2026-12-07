import { NextResponse } from "next/server";
import {
  listWishlistEntries,
  updateWishlistCategory,
} from "@/lib/db/wishlistRepo";
import { verifyAdminRequest } from "@/lib/firebase/authServer";
import {
  assertJsonBodySize,
  InvalidJsonError,
  PayloadTooLargeError,
} from "@/lib/security/sanitize";
import { wishlistCategoryUpdateSchema } from "@/lib/validation/schemas";

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  const entries = await listWishlistEntries(500);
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

    const body = await assertJsonBodySize(request, 4_096);
    const parsed = wishlistCategoryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Datos inválidos al actualizar la categoría.",
        },
        { status: 400 }
      );
    }

    await updateWishlistCategory(parsed.data.id, parsed.data.category);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 413 });
    }
    if (err instanceof InvalidJsonError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { ok: false, error: "No se pudo actualizar la categoría." },
      { status: 500 }
    );
  }
}
