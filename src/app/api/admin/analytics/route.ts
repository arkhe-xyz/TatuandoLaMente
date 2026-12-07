import { NextResponse } from "next/server";
import { getAdminAnalyticsOverview } from "@/lib/db/analyticsAdminRepo";
import { verifyAdminRequest } from "@/lib/firebase/authServer";
import type { DateRangePreset } from "@/lib/utils/dateRange";

const VALID_PRESETS = new Set<DateRangePreset>([
  "7d",
  "15d",
  "30d",
  "all",
  "custom",
]);

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawPreset = searchParams.get("preset") as DateRangePreset | null;
  const preset: DateRangePreset =
    rawPreset && VALID_PRESETS.has(rawPreset) ? rawPreset : "30d";
  const from = searchParams.get("from") ?? undefined;
  const to = searchParams.get("to") ?? undefined;

  const overview = await getAdminAnalyticsOverview({ preset, from, to });
  return NextResponse.json({ ok: true, overview }, { status: 200 });
}
