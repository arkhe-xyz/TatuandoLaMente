import { NextResponse } from "next/server";
import {
  createBulkCampaign,
  deleteBulkCampaign,
  deleteEmailSequenceStep,
  listBulkCampaigns,
  listEmailSequenceSteps,
  processScheduledEmails,
  saveEmailSequenceStep,
} from "@/lib/db/emailCampaignRepo";
import { verifyAdminRequest } from "@/lib/firebase/authServer";
import {
  assertJsonBodySize,
  InvalidJsonError,
  PayloadTooLargeError,
} from "@/lib/security/sanitize";
import {
  bulkEmailCreateSchema,
  emailSequenceStepInputSchema,
} from "@/lib/validation/schemas";

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  const [campaigns, sequenceSteps] = await Promise.all([
    listBulkCampaigns(40),
    listEmailSequenceSteps(),
  ]);

  return NextResponse.json(
    { ok: true, campaigns, sequenceSteps },
    { status: 200 }
  );
}

export async function POST(request: Request) {
  try {
    const auth = await verifyAdminRequest(request);
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: auth.error },
        { status: auth.status }
      );
    }

    const body = (await assertJsonBodySize(request, 24_576)) as Record<
      string,
      unknown
    >;
    const action = typeof body.action === "string" ? body.action : "";

    if (action === "run_now") {
      const summary = await processScheduledEmails();
      return NextResponse.json({ ok: true, summary }, { status: 200 });
    }

    if (action === "save_step") {
      const { action: _omitted, ...rest } = body;
      const parsed = emailSequenceStepInputSchema.safeParse(rest);
      if (!parsed.success) {
        return NextResponse.json(
          {
            ok: false,
            error:
              parsed.error.issues[0]?.message ??
              "Datos inválidos en el paso del camino de correos.",
          },
          { status: 400 }
        );
      }
      const step = await saveEmailSequenceStep(parsed.data, auth.uid);
      return NextResponse.json({ ok: true, step }, { status: 200 });
    }

    if (action === "create_bulk") {
      const { action: _omitted, ...rest } = body;
      const parsed = bulkEmailCreateSchema.safeParse(rest);
      if (!parsed.success) {
        return NextResponse.json(
          {
            ok: false,
            error:
              parsed.error.issues[0]?.message ??
              "Datos inválidos para el envío masivo.",
          },
          { status: 400 }
        );
      }
      const campaign = await createBulkCampaign(parsed.data, auth.uid);
      return NextResponse.json({ ok: true, campaign }, { status: 200 });
    }

    return NextResponse.json(
      { ok: false, error: "Acción no reconocida." },
      { status: 400 }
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
          err instanceof Error
            ? err.message
            : "No se pudo procesar la solicitud de correos.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  const { searchParams } = new URL(request.url);
  const stepId = searchParams.get("stepId")?.trim() ?? "";
  const campaignId = searchParams.get("campaignId")?.trim() ?? "";

  if (stepId) {
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(stepId)) {
      return NextResponse.json(
        { ok: false, error: "Identificador de paso inválido." },
        { status: 400 }
      );
    }
    await deleteEmailSequenceStep(stepId);
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  if (campaignId) {
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(campaignId)) {
      return NextResponse.json(
        { ok: false, error: "Identificador de correo inválido." },
        { status: 400 }
      );
    }
    await deleteBulkCampaign(campaignId);
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  return NextResponse.json(
    { ok: false, error: "Falta el identificador a eliminar." },
    { status: 400 }
  );
}
