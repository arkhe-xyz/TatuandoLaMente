import { NextResponse } from "next/server";
import { listWishlistEntries } from "@/lib/db/wishlistRepo";
import { verifyAdminRequest } from "@/lib/firebase/authServer";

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
