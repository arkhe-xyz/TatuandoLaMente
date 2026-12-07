import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { sendCustomBrandedEmail } from "@/lib/email/sendWishlistWelcome";
import type { BulkEmailCampaign, EmailSequenceStep } from "@/lib/types/domain";
import type {
  BulkEmailCreateInput,
  EmailSequenceStepInput,
} from "@/lib/validation/schemas";

const DAY_MS = 24 * 60 * 60 * 1000;

function toIsoString(val: unknown, fallback: string): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === "string" && val.length > 0) return val;
  return fallback;
}

export async function listEmailSequenceSteps(): Promise<EmailSequenceStep[]> {
  const adminDb = getAdminDb();
  if (!adminDb) return [];

  const snap = await adminDb
    .collection("email_sequence_steps")
    .orderBy("delayDays", "asc")
    .limit(50)
    .get();

  const fallback = new Date().toISOString();
  return snap.docs.map((docSnap, idx) => {
    const d = docSnap.data() as Record<string, unknown>;
    return {
      id: docSnap.id,
      orderIndex: typeof d.orderIndex === "number" ? d.orderIndex : idx + 1,
      delayDays: typeof d.delayDays === "number" ? d.delayDays : 1,
      enabled: typeof d.enabled === "boolean" ? d.enabled : true,
      subject: String(d.subject ?? ""),
      greeting: String(d.greeting ?? "Hola,"),
      bodyParagraphs: Array.isArray(d.bodyParagraphs)
        ? d.bodyParagraphs.filter((p): p is string => typeof p === "string")
        : [],
      ctaLabel: String(d.ctaLabel ?? ""),
      ctaUrl: String(d.ctaUrl ?? ""),
      updatedAt: toIsoString(d.updatedAt, fallback),
      updatedByUid: String(d.updatedByUid ?? ""),
    };
  });
}

export async function saveEmailSequenceStep(
  input: EmailSequenceStepInput,
  uid: string
): Promise<EmailSequenceStep> {
  const adminDb = getAdminDb();
  if (!adminDb) {
    throw new Error("Cloud Firestore no está configurado en el servidor.");
  }

  const col = adminDb.collection("email_sequence_steps");
  const docRef = input.id ? col.doc(input.id) : col.doc();
  const nowServer = FieldValue.serverTimestamp();
  const nowIso = new Date().toISOString();

  await docRef.set(
    {
      id: docRef.id,
      delayDays: input.delayDays,
      enabled: input.enabled,
      subject: input.subject,
      greeting: input.greeting,
      bodyParagraphs: input.bodyParagraphs,
      ctaLabel: input.ctaLabel,
      ctaUrl: input.ctaUrl,
      updatedAt: nowServer,
      updatedByUid: uid,
    },
    { merge: true }
  );

  return {
    id: docRef.id,
    orderIndex: input.delayDays,
    delayDays: input.delayDays,
    enabled: input.enabled,
    subject: input.subject,
    greeting: input.greeting,
    bodyParagraphs: input.bodyParagraphs,
    ctaLabel: input.ctaLabel,
    ctaUrl: input.ctaUrl,
    updatedAt: nowIso,
    updatedByUid: uid,
  };
}

export async function deleteEmailSequenceStep(stepId: string): Promise<void> {
  const adminDb = getAdminDb();
  if (!adminDb) {
    throw new Error("Cloud Firestore no está configurado en el servidor.");
  }
  await adminDb.collection("email_sequence_steps").doc(stepId).delete();
}

export async function listBulkCampaigns(
  limitCount = 40
): Promise<BulkEmailCampaign[]> {
  const adminDb = getAdminDb();
  if (!adminDb) return [];

  const snap = await adminDb
    .collection("email_campaigns")
    .orderBy("createdAt", "desc")
    .limit(limitCount)
    .get();

  const fallback = new Date().toISOString();
  return snap.docs.map((docSnap) => {
    const d = docSnap.data() as Record<string, unknown>;
    return {
      id: docSnap.id,
      targetType: d.targetType === "categories" ? "categories" : "all",
      categories: Array.isArray(d.categories)
        ? d.categories.filter((c): c is string => typeof c === "string")
        : [],
      subject: String(d.subject ?? ""),
      greeting: String(d.greeting ?? "Hola,"),
      bodyParagraphs: Array.isArray(d.bodyParagraphs)
        ? d.bodyParagraphs.filter((p): p is string => typeof p === "string")
        : [],
      ctaLabel: String(d.ctaLabel ?? ""),
      ctaUrl: String(d.ctaUrl ?? ""),
      status:
        (d.status as BulkEmailCampaign["status"]) ?? "scheduled",
      scheduledFor: d.scheduledFor ? toIsoString(d.scheduledFor, fallback) : null,
      sentAt: d.sentAt ? toIsoString(d.sentAt, fallback) : null,
      recipientCount:
        typeof d.recipientCount === "number" ? d.recipientCount : 0,
      sentCount: typeof d.sentCount === "number" ? d.sentCount : 0,
      failedCount: typeof d.failedCount === "number" ? d.failedCount : 0,
      createdByUid: String(d.createdByUid ?? ""),
      createdAt: toIsoString(d.createdAt, fallback),
    };
  });
}

export async function createBulkCampaign(
  input: BulkEmailCreateInput,
  uid: string
): Promise<BulkEmailCampaign> {
  const adminDb = getAdminDb();
  if (!adminDb) {
    throw new Error("Cloud Firestore no está configurado en el servidor.");
  }

  const col = adminDb.collection("email_campaigns");
  const docRef = input.id ? col.doc(input.id) : col.doc();
  const nowIso = new Date().toISOString();
  const scheduledForIso =
    input.mode === "schedule"
      ? input.scheduledFor && !Number.isNaN(Date.parse(input.scheduledFor))
        ? new Date(input.scheduledFor).toISOString()
        : nowIso
      : null;

  const nextStatus: BulkEmailCampaign["status"] =
    input.mode === "draft"
      ? "draft"
      : input.mode === "send_now"
        ? "processing"
        : "scheduled";

  const payload = {
    id: docRef.id,
    targetType: input.targetType,
    categories: input.targetType === "categories" ? input.categories : [],
    subject: input.subject,
    greeting: input.greeting,
    bodyParagraphs: input.bodyParagraphs,
    ctaLabel: input.ctaLabel,
    ctaUrl: input.ctaUrl,
    status: nextStatus,
    scheduledFor: scheduledForIso,
    sentAt: null,
    recipientCount: 0,
    sentCount: 0,
    failedCount: 0,
    createdByUid: uid,
    createdAt: FieldValue.serverTimestamp(),
  };

  await docRef.set(payload, { merge: true });

  if (input.mode === "send_now") {
    return dispatchBulkCampaign(docRef.id);
  }

  return {
    ...payload,
    createdAt: nowIso,
  };
}

export async function deleteBulkCampaign(campaignId: string): Promise<void> {
  const adminDb = getAdminDb();
  if (!adminDb) {
    throw new Error("Cloud Firestore no está configurado en el servidor.");
  }
  await adminDb.collection("email_campaigns").doc(campaignId).delete();
}

export async function dispatchBulkCampaign(
  campaignId: string
): Promise<BulkEmailCampaign> {
  const adminDb = getAdminDb();
  if (!adminDb) {
    throw new Error("Cloud Firestore no está configurado en el servidor.");
  }

  const campaignRef = adminDb.collection("email_campaigns").doc(campaignId);
  const campaignSnap = await campaignRef.get();
  if (!campaignSnap.exists) {
    throw new Error("Campaña no encontrada.");
  }

  const d = campaignSnap.data() as Record<string, unknown>;
  const targetType = d.targetType === "categories" ? "categories" : "all";
  const categories = Array.isArray(d.categories)
    ? d.categories.filter((c): c is string => typeof c === "string")
    : [];

  await campaignRef.update({ status: "processing" });

  const wishlistSnap = await adminDb
    .collection("wishlist_mentoria")
    .limit(1000)
    .get();

  const recipients = wishlistSnap.docs
    .map((docSnap) => docSnap.data() as Record<string, unknown>)
    .filter((entry) => {
      const email = typeof entry.email === "string" ? entry.email : "";
      if (!email) return false;
      if (targetType === "all") return true;
      const cat =
        typeof entry.category === "string" && entry.category.trim()
          ? entry.category
          : "General";
      return categories.includes(cat);
    })
    .map((entry) => String(entry.email));

  let sentCount = 0;
  let failedCount = 0;

  for (const email of recipients) {
    const result = await sendCustomBrandedEmail(email, {
      subject: String(d.subject ?? ""),
      greeting: String(d.greeting ?? "Hola,"),
      bodyParagraphs: Array.isArray(d.bodyParagraphs)
        ? d.bodyParagraphs.filter((p): p is string => typeof p === "string")
        : [],
      ctaLabel: String(d.ctaLabel ?? ""),
      ctaUrl: String(d.ctaUrl ?? ""),
    });
    if (result === "sent") {
      sentCount += 1;
    } else {
      failedCount += 1;
    }
  }

  const finalStatus: BulkEmailCampaign["status"] =
    recipients.length === 0 || sentCount > 0 ? "sent" : "failed";

  await campaignRef.update({
    status: finalStatus,
    recipientCount: recipients.length,
    sentCount,
    failedCount,
    sentAt: FieldValue.serverTimestamp(),
  });

  const updated = await listBulkCampaigns(40);
  const found = updated.find((c) => c.id === campaignId);
  if (!found) {
    throw new Error("No se pudo leer la campaña actualizada.");
  }
  return found;
}

export interface ProcessEmailsSummary {
  campaignsProcessed: number;
  sequenceEmailsSent: number;
  sequenceEmailsFailed: number;
}

export async function processScheduledEmails(): Promise<ProcessEmailsSummary> {
  const adminDb = getAdminDb();
  if (!adminDb) {
    return {
      campaignsProcessed: 0,
      sequenceEmailsSent: 0,
      sequenceEmailsFailed: 0,
    };
  }

  const nowMs = Date.now();
  let campaignsProcessed = 0;
  let sequenceEmailsSent = 0;
  let sequenceEmailsFailed = 0;

  // 1. Procesar campañas bulk programadas cuya fecha ya venció
  const scheduledSnap = await adminDb
    .collection("email_campaigns")
    .where("status", "==", "scheduled")
    .limit(20)
    .get();

  for (const docSnap of scheduledSnap.docs) {
    const d = docSnap.data() as Record<string, unknown>;
    const scheduledIso = toIsoString(d.scheduledFor, "");
    const scheduledMs = scheduledIso ? Date.parse(scheduledIso) : 0;
    if (!scheduledMs || scheduledMs <= nowMs) {
      await dispatchBulkCampaign(docSnap.id);
      campaignsProcessed += 1;
    }
  }

  // 2. Procesar pasos activos del Camino de Correos
  const steps = (await listEmailSequenceSteps()).filter((s) => s.enabled);
  if (steps.length === 0) {
    return {
      campaignsProcessed,
      sequenceEmailsSent,
      sequenceEmailsFailed,
    };
  }

  const wishlistSnap = await adminDb
    .collection("wishlist_mentoria")
    .limit(1000)
    .get();

  for (const docSnap of wishlistSnap.docs) {
    const data = docSnap.data() as Record<string, unknown>;
    const email = typeof data.email === "string" ? data.email : "";
    if (!email) continue;

    const createdIso = toIsoString(data.createdAt, "");
    const createdMs = createdIso ? Date.parse(createdIso) : 0;
    if (!createdMs || Number.isNaN(createdMs)) continue;

    const sentStepIds = Array.isArray(data.sequenceSentStepIds)
      ? data.sequenceSentStepIds.filter((s): s is string => typeof s === "string")
      : [];

    for (const step of steps) {
      if (sentStepIds.includes(step.id)) continue;
      const dueMs = createdMs + step.delayDays * DAY_MS;
      if (dueMs > nowMs) continue;

      const result = await sendCustomBrandedEmail(email, {
        subject: step.subject,
        greeting: step.greeting,
        bodyParagraphs: step.bodyParagraphs,
        ctaLabel: step.ctaLabel,
        ctaUrl: step.ctaUrl,
      });

      if (result === "sent") {
        sequenceEmailsSent += 1;
        await docSnap.ref.update({
          sequenceSentStepIds: FieldValue.arrayUnion(step.id),
        });
      } else {
        sequenceEmailsFailed += 1;
      }
    }
  }

  return {
    campaignsProcessed,
    sequenceEmailsSent,
    sequenceEmailsFailed,
  };
}
