import { NextResponse } from "next/server";
import { processScheduledEmails } from "@/lib/db/emailCampaignRepo";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET ?? "";
  if (cronSecret) {
    const authHeader = request.headers.get("authorization") ?? "";
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { ok: false, error: "No autorizado." },
        { status: 401 }
      );
    }
  }

  const summary = await processScheduledEmails();
  return NextResponse.json({ ok: true, summary }, { status: 200 });
}
