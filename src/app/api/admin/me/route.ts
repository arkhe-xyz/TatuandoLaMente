import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { verifyAdminRequest } from "@/lib/firebase/authServer";

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  let displayName = auth.email;
  const adminDb = getAdminDb();
  if (adminDb) {
    const docSnap = await adminDb.collection("users").doc(auth.uid).get();
    const data = docSnap.data() as { displayName?: unknown } | undefined;
    if (typeof data?.displayName === "string" && data.displayName.trim()) {
      displayName = data.displayName;
    }
  }

  return NextResponse.json(
    {
      ok: true,
      user: {
        uid: auth.uid,
        displayName,
        email: auth.email,
        role: "admin" as const,
      },
    },
    { status: 200 }
  );
}
