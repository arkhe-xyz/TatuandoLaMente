import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import type { TrafficSource, WishlistMentoriaEntry } from "@/lib/types/domain";
import type { WishlistSubmitInput } from "@/lib/validation/schemas";

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function toIsoString(val: unknown, fallback: string): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === "string" && val.length > 0) return val;
  return fallback;
}

export interface CreateWishlistResult {
  entry: WishlistMentoriaEntry;
  alreadyRegistered: boolean;
  persisted: boolean;
}

export async function createOrGetWishlistEntry(
  input: WishlistSubmitInput,
  videoPilarIdAtSignup: string
): Promise<CreateWishlistResult> {
  const adminDb = getAdminDb();
  const nowIso = new Date().toISOString();

  if (!adminDb) {
    return {
      persisted: false,
      alreadyRegistered: false,
      entry: {
        id: `local_${Date.now()}`,
        email: input.email,
        source: input.source,
        utmCampaign: input.utmCampaign,
        referrerDomain: input.referrerDomain,
        sessionId: input.sessionId,
        videoPilarIdAtSignup,
        welcomeEmailStatus: "pending",
        convertedToMemberUid: null,
        convertedAt: null,
        createdAt: nowIso,
      },
    };
  }

  const col = adminDb.collection("wishlist_mentoria");
  const existingSnap = await col
    .where("email", "==", input.email)
    .limit(1)
    .get();

  if (!existingSnap.empty) {
    const docSnap = existingSnap.docs[0];
    const data = docSnap.data() as Record<string, unknown>;
    return {
      persisted: true,
      alreadyRegistered: true,
      entry: {
        id: docSnap.id,
        email: String(data.email ?? input.email),
        source: (data.source as TrafficSource) ?? "direct",
        utmCampaign:
          typeof data.utmCampaign === "string" ? data.utmCampaign : undefined,
        referrerDomain:
          typeof data.referrerDomain === "string"
            ? data.referrerDomain
            : undefined,
        sessionId: String(data.sessionId ?? ""),
        videoPilarIdAtSignup: String(data.videoPilarIdAtSignup ?? ""),
        welcomeEmailStatus:
          (data.welcomeEmailStatus as "pending" | "sent" | "failed") ??
          "pending",
        welcomeEmailSentAt: data.welcomeEmailSentAt
          ? toIsoString(data.welcomeEmailSentAt, nowIso)
          : undefined,
        convertedToMemberUid:
          typeof data.convertedToMemberUid === "string"
            ? data.convertedToMemberUid
            : null,
        convertedAt: data.convertedAt
          ? toIsoString(data.convertedAt, nowIso)
          : null,
        createdAt: toIsoString(data.createdAt, nowIso),
      },
    };
  }

  const docRef = col.doc();
  const docPayload: Record<string, unknown> = {
    id: docRef.id,
    email: input.email,
    source: input.source,
    sessionId: input.sessionId,
    videoPilarIdAtSignup,
    welcomeEmailStatus: "pending",
    category: "General",
    sequenceSentStepIds: [],
    convertedToMemberUid: null,
    convertedAt: null,
    createdAt: FieldValue.serverTimestamp(),
  };

  if (input.utmCampaign) docPayload.utmCampaign = input.utmCampaign;
  if (input.referrerDomain) docPayload.referrerDomain = input.referrerDomain;

  await docRef.set(docPayload);

  const dateKey = getTodayDateKey();
  await adminDb
    .collection("analytics_daily")
    .doc(dateKey)
    .set(
      {
        date: dateKey,
        wishlistCount: FieldValue.increment(1),
      },
      { merge: true }
    );

  return {
    persisted: true,
    alreadyRegistered: false,
    entry: {
      id: docRef.id,
      email: input.email,
      source: input.source,
      utmCampaign: input.utmCampaign,
      referrerDomain: input.referrerDomain,
      sessionId: input.sessionId,
      videoPilarIdAtSignup,
      welcomeEmailStatus: "pending",
      category: "General",
      sequenceSentStepIds: [],
      convertedToMemberUid: null,
      convertedAt: null,
      createdAt: nowIso,
    },
  };
}

export async function updateWishlistEmailStatus(
  id: string,
  status: "pending" | "sent" | "failed"
): Promise<void> {
  const adminDb = getAdminDb();
  if (!adminDb || id.startsWith("local_")) return;

  const updateData: Record<string, unknown> = {
    welcomeEmailStatus: status,
  };
  if (status === "sent") {
    updateData.welcomeEmailSentAt = FieldValue.serverTimestamp();
  }

  await adminDb.collection("wishlist_mentoria").doc(id).update(updateData);
}

export async function updateWishlistCategory(
  id: string,
  category: string
): Promise<void> {
  const adminDb = getAdminDb();
  if (!adminDb || id.startsWith("local_")) return;

  await adminDb
    .collection("wishlist_mentoria")
    .doc(id)
    .update({ category: category.trim() || "General" });
}

export async function listWishlistEntries(
  limitCount = 500
): Promise<WishlistMentoriaEntry[]> {
  const adminDb = getAdminDb();
  if (!adminDb) return [];

  const snap = await adminDb
    .collection("wishlist_mentoria")
    .orderBy("createdAt", "desc")
    .limit(limitCount)
    .get();

  const fallbackIso = new Date().toISOString();
  return snap.docs.map((docSnap) => {
    const data = docSnap.data() as Record<string, unknown>;
    return {
      id: docSnap.id,
      email: String(data.email ?? ""),
      source: (data.source as TrafficSource) ?? "direct",
      utmCampaign:
        typeof data.utmCampaign === "string" ? data.utmCampaign : undefined,
      referrerDomain:
        typeof data.referrerDomain === "string"
          ? data.referrerDomain
          : undefined,
      sessionId: String(data.sessionId ?? ""),
      videoPilarIdAtSignup: String(data.videoPilarIdAtSignup ?? ""),
      welcomeEmailStatus:
        (data.welcomeEmailStatus as "pending" | "sent" | "failed") ?? "pending",
      welcomeEmailSentAt: data.welcomeEmailSentAt
        ? toIsoString(data.welcomeEmailSentAt, fallbackIso)
        : undefined,
      category:
        typeof data.category === "string" && data.category.trim()
          ? data.category
          : "General",
      sequenceSentStepIds: Array.isArray(data.sequenceSentStepIds)
        ? data.sequenceSentStepIds.filter(
            (s): s is string => typeof s === "string"
          )
        : [],
      convertedToMemberUid:
        typeof data.convertedToMemberUid === "string"
          ? data.convertedToMemberUid
          : null,
      convertedAt: data.convertedAt
        ? toIsoString(data.convertedAt, fallbackIso)
        : null,
      createdAt: toIsoString(data.createdAt, fallbackIso),
    };
  });
}
