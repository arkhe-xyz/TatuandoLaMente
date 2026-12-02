import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { normalizeBodyZone } from "@/lib/security/sanitize";
import type {
  TrafficSource,
  ValoracionStatus,
  ValoracionTatuajeEntry,
} from "@/lib/types/domain";
import type { ValoracionSubmitInput } from "@/lib/validation/schemas";

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function toIsoString(val: unknown, fallback: string): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === "string" && val.length > 0) return val;
  return fallback;
}

export interface CreateValoracionResult {
  entry: ValoracionTatuajeEntry;
  persisted: boolean;
}

/**
 * Persists a tattoo valuation request strictly WITHOUT an `email` field.
 */
export async function createValoracionEntry(
  input: ValoracionSubmitInput
): Promise<CreateValoracionResult> {
  const adminDb = getAdminDb();
  const nowIso = new Date().toISOString();
  const lugarCuerpoNormalizado = normalizeBodyZone(input.lugarCuerpo);

  if (!adminDb) {
    return {
      persisted: false,
      entry: {
        id: `local_${Date.now()}`,
        nombre: input.nombre,
        telefono: input.telefono,
        fechaTentativa: input.fechaTentativa,
        lugarCuerpo: input.lugarCuerpo,
        lugarCuerpoNormalizado,
        descripcionIdea: input.descripcionIdea,
        source: input.source,
        sessionId: input.sessionId,
        status: "nuevo",
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    };
  }

  const docRef = adminDb.collection("valoraciones_tatuaje").doc();
  const serverNow = FieldValue.serverTimestamp();

  await docRef.set({
    id: docRef.id,
    nombre: input.nombre,
    telefono: input.telefono,
    fechaTentativa: input.fechaTentativa,
    lugarCuerpo: input.lugarCuerpo,
    lugarCuerpoNormalizado,
    descripcionIdea: input.descripcionIdea,
    source: input.source,
    sessionId: input.sessionId,
    status: "nuevo",
    createdAt: serverNow,
    updatedAt: serverNow,
  });

  const dateKey = getTodayDateKey();
  await adminDb
    .collection("analytics_daily")
    .doc(dateKey)
    .set(
      {
        date: dateKey,
        valoracionesCount: FieldValue.increment(1),
        bodyZoneCounts: {
          [lugarCuerpoNormalizado]: FieldValue.increment(1),
        },
        tentativeDateCounts: {
          [input.fechaTentativa]: FieldValue.increment(1),
        },
      },
      { merge: true }
    );

  return {
    persisted: true,
    entry: {
      id: docRef.id,
      nombre: input.nombre,
      telefono: input.telefono,
      fechaTentativa: input.fechaTentativa,
      lugarCuerpo: input.lugarCuerpo,
      lugarCuerpoNormalizado,
      descripcionIdea: input.descripcionIdea,
      source: input.source,
      sessionId: input.sessionId,
      status: "nuevo",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  };
}

export async function listValoracionEntries(
  limitCount = 500
): Promise<ValoracionTatuajeEntry[]> {
  const adminDb = getAdminDb();
  if (!adminDb) return [];

  const snap = await adminDb
    .collection("valoraciones_tatuaje")
    .orderBy("createdAt", "desc")
    .limit(limitCount)
    .get();

  const fallbackIso = new Date().toISOString();
  return snap.docs.map((docSnap) => {
    const data = docSnap.data() as Record<string, unknown>;
    return {
      id: docSnap.id,
      nombre: String(data.nombre ?? ""),
      telefono: String(data.telefono ?? ""),
      fechaTentativa: String(data.fechaTentativa ?? ""),
      lugarCuerpo: String(data.lugarCuerpo ?? ""),
      lugarCuerpoNormalizado: String(data.lugarCuerpoNormalizado ?? ""),
      descripcionIdea: String(data.descripcionIdea ?? ""),
      source: (data.source as TrafficSource) ?? "direct",
      sessionId: String(data.sessionId ?? ""),
      status: (data.status as ValoracionStatus) ?? "nuevo",
      adminNotes:
        typeof data.adminNotes === "string" ? data.adminNotes : undefined,
      createdAt: toIsoString(data.createdAt, fallbackIso),
      updatedAt: toIsoString(data.updatedAt, fallbackIso),
    };
  });
}

export async function updateValoracionStatus(
  id: string,
  status: ValoracionStatus,
  adminNotes?: string
): Promise<void> {
  const adminDb = getAdminDb();
  if (!adminDb) {
    throw new Error("Cloud Firestore no está configurado en el servidor.");
  }

  const updatePayload: Record<string, unknown> = {
    status,
    updatedAt: FieldValue.serverTimestamp(),
  };

  if (typeof adminNotes === "string") {
    updatePayload.adminNotes = adminNotes;
  }

  await adminDb
    .collection("valoraciones_tatuaje")
    .doc(id)
    .update(updatePayload);
}
