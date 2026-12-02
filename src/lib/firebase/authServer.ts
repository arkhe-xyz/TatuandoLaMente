import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";

export type AdminVerifyResult =
  | { ok: true; uid: string; email: string }
  | { ok: false; status: 401 | 403 | 503; error: string };

/**
 * Verifies the Firebase Auth Bearer token and enforces `users/{uid}` role === "admin"
 * strictly by `uid`, never by email address.
 */
export async function verifyAdminRequest(
  request: Request
): Promise<AdminVerifyResult> {
  const adminAuth = getAdminAuth();
  const adminDb = getAdminDb();

  if (!adminAuth || !adminDb) {
    return {
      ok: false,
      status: 503,
      error: "Servicio de autenticación administrativa no configurado.",
    };
  }

  const authHeader = request.headers.get("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "Credenciales requeridas." };
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 4096) {
    return { ok: false, status: 401, error: "Token de sesión inválido." };
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken, true);
    const userDoc = await adminDb.collection("users").doc(decoded.uid).get();

    if (!userDoc.exists) {
      return { ok: false, status: 403, error: "Acceso administrativo no autorizado." };
    }

    const userData = userDoc.data() as
      | { role?: unknown; active?: unknown; email?: unknown }
      | undefined;

    if (userData?.role !== "admin" || userData?.active !== true) {
      return { ok: false, status: 403, error: "Permisos insuficientes." };
    }

    return {
      ok: true,
      uid: decoded.uid,
      email:
        typeof userData.email === "string"
          ? userData.email
          : decoded.email ?? "",
    };
  } catch {
    return { ok: false, status: 401, error: "Sesión expirada o inválida." };
  }
}
