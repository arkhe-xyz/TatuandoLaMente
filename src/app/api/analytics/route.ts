import { NextResponse } from "next/server";
import { recordAnalyticsEvent } from "@/lib/db/analyticsRepo";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import {
  assertJsonBodySize,
  InvalidJsonError,
  PayloadTooLargeError,
} from "@/lib/security/sanitize";
import { analyticsEventSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`analytics:${ip}`, 60, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await assertJsonBodySize(request, 8_192);
    const parsed = analyticsEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    await recordAnalyticsEvent(parsed.data);

    return NextResponse.json({ ok: true }, { status: 202 });
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json({ ok: false }, { status: 413 });
    }
    if (err instanceof InvalidJsonError) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
