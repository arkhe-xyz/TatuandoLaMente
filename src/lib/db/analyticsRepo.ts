import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import type { AnalyticsEventInput } from "@/lib/validation/schemas";

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function recordAnalyticsEvent(
  input: AnalyticsEventInput
): Promise<void> {
  const adminDb = getAdminDb();
  if (!adminDb) return;

  const sessionRef = adminDb
    .collection("analytics_sessions")
    .doc(input.sessionId);
  const dailyRef = adminDb
    .collection("analytics_daily")
    .doc(getTodayDateKey());
  const nowServer = FieldValue.serverTimestamp();

  if (input.eventName !== "session_heartbeat") {
    const clickField =
      input.eventName === "video_pilar_click"
        ? "clickedVideoPilar"
        : input.eventName === "youtube_channel_click"
          ? "clickedYoutubeChannel"
          : "clickedVideoMatriz";

    await adminDb.runTransaction(async (tx) => {
      const snap = await tx.get(sessionRef);
      const prev = (snap.data() ?? {}) as Record<string, unknown>;
      const alreadyClicked = prev[clickField] === true;

      if (!snap.exists) {
        tx.set(sessionRef, {
          sessionId: input.sessionId,
          source: input.source,
          referrerRaw: input.referrerRaw ?? "",
          deviceType: input.deviceType,
          sectionDurationsMs: {
            hero_mandala: 0,
            video_pilar: 0,
            valoracion_tatuaje: 0,
            cierre_wishlist: 0,
          },
          mandalaDrawMs: 0,
          mandalaSymmetryUsed: [],
          mandalaClearedCount: 0,
          clickedVideoPilar: input.eventName === "video_pilar_click",
          clickedYoutubeChannel: input.eventName === "youtube_channel_click",
          clickedVideoMatriz: input.eventName === "video_matriz_click",
          convertedWishlist: false,
          convertedValoracion: false,
          startedAt: nowServer,
          lastHeartbeatAt: nowServer,
        });
      } else {
        tx.update(sessionRef, {
          [clickField]: true,
          lastHeartbeatAt: nowServer,
        });
      }

      if (!alreadyClicked) {
        if (input.eventName === "video_pilar_click") {
          tx.set(
            dailyRef,
            {
              date: getTodayDateKey(),
              videoPilarClicks: FieldValue.increment(1),
            },
            { merge: true }
          );
        } else if (input.eventName === "youtube_channel_click") {
          tx.set(
            dailyRef,
            {
              date: getTodayDateKey(),
              youtubeChannelClicks: FieldValue.increment(1),
            },
            { merge: true }
          );
        }
      }
    });
    return;
  }

  await adminDb.runTransaction(async (tx) => {
    const snap = await tx.get(sessionRef);
    const nextSections = input.sectionDurationsMs ?? {
      hero_mandala: 0,
      video_pilar: 0,
      valoracion_tatuaje: 0,
      cierre_wishlist: 0,
    };
    const nextMandalaDrawMs = input.mandalaDrawMs ?? 0;
    const nextClearedCount = input.mandalaClearedCount ?? 0;

    if (!snap.exists) {
      tx.set(sessionRef, {
        sessionId: input.sessionId,
        source: input.source,
        referrerRaw: input.referrerRaw ?? "",
        deviceType: input.deviceType,
        sectionDurationsMs: nextSections,
        mandalaDrawMs: nextMandalaDrawMs,
        mandalaSymmetryUsed: input.mandalaSymmetryUsed ?? [5],
        mandalaClearedCount: nextClearedCount,
        clickedVideoPilar: false,
        clickedYoutubeChannel: false,
        clickedVideoMatriz: false,
        convertedWishlist: false,
        convertedValoracion: false,
        startedAt: nowServer,
        lastHeartbeatAt: nowServer,
      });

      tx.set(
        dailyRef,
        {
          date: getTodayDateKey(),
          visitsTotal: FieldValue.increment(1),
          visitsBySource: {
            [input.source]: FieldValue.increment(1),
          },
          totalMandalaDrawMs: FieldValue.increment(nextMandalaDrawMs),
          totalSectionMs: {
            hero_mandala: FieldValue.increment(nextSections.hero_mandala),
            video_pilar: FieldValue.increment(nextSections.video_pilar),
            valoracion_tatuaje: FieldValue.increment(
              nextSections.valoracion_tatuaje
            ),
            cierre_wishlist: FieldValue.increment(nextSections.cierre_wishlist),
          },
        },
        { merge: true }
      );
      return;
    }

    const prev = (snap.data() ?? {}) as Record<string, unknown>;
    const prevSections =
      (prev.sectionDurationsMs as Record<string, number> | undefined) ?? {};
    const prevMandalaMs =
      typeof prev.mandalaDrawMs === "number" ? prev.mandalaDrawMs : 0;

    const deltaHero = Math.max(
      0,
      nextSections.hero_mandala - (prevSections.hero_mandala ?? 0)
    );
    const deltaVideo = Math.max(
      0,
      nextSections.video_pilar - (prevSections.video_pilar ?? 0)
    );
    const deltaVal = Math.max(
      0,
      nextSections.valoracion_tatuaje - (prevSections.valoracion_tatuaje ?? 0)
    );
    const deltaWish = Math.max(
      0,
      nextSections.cierre_wishlist - (prevSections.cierre_wishlist ?? 0)
    );
    const deltaMandala = Math.max(0, nextMandalaDrawMs - prevMandalaMs);

    const updatePayload: Record<string, unknown> = {
      sectionDurationsMs: {
        hero_mandala: Math.max(
          nextSections.hero_mandala,
          prevSections.hero_mandala ?? 0
        ),
        video_pilar: Math.max(
          nextSections.video_pilar,
          prevSections.video_pilar ?? 0
        ),
        valoracion_tatuaje: Math.max(
          nextSections.valoracion_tatuaje,
          prevSections.valoracion_tatuaje ?? 0
        ),
        cierre_wishlist: Math.max(
          nextSections.cierre_wishlist,
          prevSections.cierre_wishlist ?? 0
        ),
      },
      mandalaDrawMs: Math.max(nextMandalaDrawMs, prevMandalaMs),
      mandalaClearedCount: Math.max(
        nextClearedCount,
        typeof prev.mandalaClearedCount === "number"
          ? prev.mandalaClearedCount
          : 0
      ),
      lastHeartbeatAt: nowServer,
    };

    if (input.mandalaSymmetryUsed && input.mandalaSymmetryUsed.length > 0) {
      updatePayload.mandalaSymmetryUsed = FieldValue.arrayUnion(
        ...input.mandalaSymmetryUsed
      );
    }

    tx.update(sessionRef, updatePayload);

    if (
      deltaHero > 0 ||
      deltaVideo > 0 ||
      deltaVal > 0 ||
      deltaWish > 0 ||
      deltaMandala > 0
    ) {
      tx.set(
        dailyRef,
        {
          date: getTodayDateKey(),
          totalMandalaDrawMs: FieldValue.increment(deltaMandala),
          totalSectionMs: {
            hero_mandala: FieldValue.increment(deltaHero),
            video_pilar: FieldValue.increment(deltaVideo),
            valoracion_tatuaje: FieldValue.increment(deltaVal),
            cierre_wishlist: FieldValue.increment(deltaWish),
          },
        },
        { merge: true }
      );
    }
  });
}

export async function markSessionConversion(
  sessionId: string,
  kind: "wishlist" | "valoracion"
): Promise<void> {
  if (!sessionId) return;
  const adminDb = getAdminDb();
  if (!adminDb) return;

  const field =
    kind === "wishlist" ? "convertedWishlist" : "convertedValoracion";

  await adminDb
    .collection("analytics_sessions")
    .doc(sessionId)
    .set(
      {
        sessionId,
        [field]: true,
        lastHeartbeatAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
}
