import { NextResponse } from "next/server";
import { getAdminAnalyticsOverview } from "@/lib/db/analyticsAdminRepo";
import { verifyAdminRequest } from "@/lib/firebase/authServer";

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  const overview = await getAdminAnalyticsOverview(30);
  return NextResponse.json({ ok: true, overview }, { status: 200 });
}
