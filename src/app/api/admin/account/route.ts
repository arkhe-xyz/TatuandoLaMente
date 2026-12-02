import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { verifyAdminRequest } from "@/lib/firebase/authServer";
import {
  assertJsonBodySize,
  InvalidJsonError,
  PayloadTooLargeError,
} from "@/lib/security/sanitize";
import { adminAccountEmailUpdateSchema } from "@/lib/validation/schemas";

export async function PATCH(request: Request) {
  try {
    const auth = await verifyAdminRequest(request);
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: auth.error },
        { status: auth.status }
      );
    }

    const adminAuth = getAdminAuth();
    const adminDb = getAdminDb();
    if (!adminAuth || !adminDb) {
      return NextResponse.json(
        { ok: false, error: "Firebase Admin no está configurado." },
        { status: 503 }
      );
    }

    const body = await assertJsonBodySize(request, 4_096);
    const parsed = adminAccountEmailUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Correo electrónico inválido.",
        },
        { status: 400 }
      );
    }

    await adminAuth.updateUser(auth.uid, {
      email: parsed.data.newEmail,
    });

    await adminDb.collection("users").doc(auth.uid).update({
      email: parsed.data.newEmail,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json(
      { ok: true, email: parsed.data.newEmail },
      { status: 200 }
    );
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 413 });
    }
    if (err instanceof InvalidJsonError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      {
        ok: false,
        error:
          "No se pudo actualizar el correo. Verifica que no esté en uso en otra cuenta.",
      },
      { status: 400 }
    );
  }
}
