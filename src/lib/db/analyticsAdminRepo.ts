import { Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import type { SectionKey, TrafficSource } from "@/lib/types/domain";
import {
  isIsoInDateBounds,
  resolveDateBounds,
  type DateRangeValue,
} from "@/lib/utils/dateRange";

export interface DailyPoint {
  date: string;
  visitsTotal: number;
  wishlistCount: number;
  valoracionesCount: number;
}

export interface AdminAnalyticsOverview {
  configured: boolean;
  totals: {
    visitsTotal: number;
    wishlistCount: number;
    valoracionesCount: number;
    videoPilarClicks: number;
    youtubeChannelClicks: number;
    conversionWishlistRate: number;
    conversionValoracionRate: number;
  };
  visitsBySource: Record<TrafficSource, number>;
  avgSectionSeconds: Record<SectionKey, number>;
  avgMandalaDrawSeconds: number;
  totalMandalaCleared: number;
  symmetryCounts: Record<string, number>;
  signupsByVideoPilar: Array<{ videoId: string; count: number }>;
  topBodyZones: Array<{ zone: string; count: number }>;
  tentativeDates: Array<{ date: string; count: number }>;
  dailySeries: DailyPoint[];
}

function emptyOverview(configured: boolean): AdminAnalyticsOverview {
  return {
    configured,
    totals: {
      visitsTotal: 0,
      wishlistCount: 0,
      valoracionesCount: 0,
      videoPilarClicks: 0,
      youtubeChannelClicks: 0,
      conversionWishlistRate: 0,
      conversionValoracionRate: 0,
    },
    visitsBySource: {
      ig: 0,
      wa: 0,
      yt: 0,
      tt: 0,
      direct: 0,
      other: 0,
    },
    avgSectionSeconds: {
      hero_mandala: 0,
      video_pilar: 0,
      valoracion_tatuaje: 0,
      cierre_wishlist: 0,
    },
    avgMandalaDrawSeconds: 0,
    totalMandalaCleared: 0,
    symmetryCounts: {},
    signupsByVideoPilar: [],
    topBodyZones: [],
    tentativeDates: [],
    dailySeries: [],
  };
}

function asNumber(val: unknown): number {
  return typeof val === "number" && Number.isFinite(val) ? val : 0;
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === "string") return val;
  return "";
}

export async function getAdminAnalyticsOverview(
  range: DateRangeValue = { preset: "30d" }
): Promise<AdminAnalyticsOverview> {
  const adminDb = getAdminDb();
  if (!adminDb) {
    return emptyOverview(false);
  }

  const overview = emptyOverview(true);
  const bounds = resolveDateBounds(range);
  const dailyLimit = range.preset === "all" || range.preset === "custom" ? 1000 : 90;

  const [dailySnap, sessionsSnap, wishlistSnap] = await Promise.all([
    adminDb
      .collection("analytics_daily")
      .orderBy("date", "desc")
      .limit(dailyLimit)
      .get(),
    adminDb
      .collection("analytics_sessions")
      .orderBy("lastHeartbeatAt", "desc")
      .limit(1000)
      .get(),
    adminDb.collection("wishlist_mentoria").limit(1000).get(),
  ]);

  const bodyZoneMap = new Map<string, number>();
  const tentativeDateMap = new Map<string, number>();
  const dailySeries: DailyPoint[] = [];

  for (const docSnap of dailySnap.docs) {
    const d = docSnap.data() as Record<string, unknown>;
    const date = String(d.date ?? docSnap.id);
    if (bounds.fromKey && date < bounds.fromKey) continue;
    if (bounds.toKey && date > bounds.toKey) continue;
    const visits = asNumber(d.visitsTotal);
    const wish = asNumber(d.wishlistCount);
    const val = asNumber(d.valoracionesCount);

    overview.totals.visitsTotal += visits;
    overview.totals.wishlistCount += wish;
    overview.totals.valoracionesCount += val;
    overview.totals.videoPilarClicks += asNumber(d.videoPilarClicks);
    overview.totals.youtubeChannelClicks += asNumber(d.youtubeChannelClicks);

    dailySeries.push({
      date,
      visitsTotal: visits,
      wishlistCount: wish,
      valoracionesCount: val,
    });

    const bySource = d.visitsBySource as Record<string, unknown> | undefined;
    if (bySource && typeof bySource === "object") {
      for (const src of Object.keys(overview.visitsBySource) as TrafficSource[]) {
        overview.visitsBySource[src] += asNumber(bySource[src]);
      }
    }

    const zones = d.bodyZoneCounts as Record<string, unknown> | undefined;
    if (zones && typeof zones === "object") {
      for (const [k, v] of Object.entries(zones)) {
        bodyZoneMap.set(k, (bodyZoneMap.get(k) ?? 0) + asNumber(v));
      }
    }

    const dates = d.tentativeDateCounts as Record<string, unknown> | undefined;
    if (dates && typeof dates === "object") {
      for (const [k, v] of Object.entries(dates)) {
        tentativeDateMap.set(k, (tentativeDateMap.get(k) ?? 0) + asNumber(v));
      }
    }
  }

  overview.dailySeries = dailySeries.reverse();

  const filteredSessions = sessionsSnap.docs.filter((sSnap) => {
    const s = sSnap.data() as Record<string, unknown>;
    const hbIso = toIsoString(s.lastHeartbeatAt) || toIsoString(s.startedAt);
    return hbIso ? isIsoInDateBounds(hbIso, bounds) : true;
  });

  const sessionCount = filteredSessions.length;
  if (sessionCount > 0) {
    let sumHero = 0;
    let sumVideo = 0;
    let sumVal = 0;
    let sumWish = 0;
    let sumMandala = 0;

    for (const sSnap of filteredSessions) {
      const s = sSnap.data() as Record<string, unknown>;
      const sec = s.sectionDurationsMs as Record<string, unknown> | undefined;
      sumHero += asNumber(sec?.hero_mandala);
      sumVideo += asNumber(sec?.video_pilar);
      sumVal += asNumber(sec?.valoracion_tatuaje);
      sumWish += asNumber(sec?.cierre_wishlist);
      sumMandala += asNumber(s.mandalaDrawMs);
      overview.totalMandalaCleared += asNumber(s.mandalaClearedCount);

      if (Array.isArray(s.mandalaSymmetryUsed)) {
        for (const sym of s.mandalaSymmetryUsed) {
          const key = String(sym);
          overview.symmetryCounts[key] =
            (overview.symmetryCounts[key] ?? 0) + 1;
        }
      }
    }

    overview.avgSectionSeconds = {
      hero_mandala: Math.round(sumHero / sessionCount / 1000),
      video_pilar: Math.round(sumVideo / sessionCount / 1000),
      valoracion_tatuaje: Math.round(sumVal / sessionCount / 1000),
      cierre_wishlist: Math.round(sumWish / sessionCount / 1000),
    };
    overview.avgMandalaDrawSeconds = Math.round(
      sumMandala / sessionCount / 1000
    );
  }

  const videoSignupMap = new Map<string, number>();
  for (const wSnap of wishlistSnap.docs) {
    const w = wSnap.data() as Record<string, unknown>;
    const createdIso = toIsoString(w.createdAt);
    if (createdIso && !isIsoInDateBounds(createdIso, bounds)) continue;
    const rawVid =
      typeof w.videoPilarIdAtSignup === "string" && w.videoPilarIdAtSignup
        ? w.videoPilarIdAtSignup
        : "sin_video_activo";
    videoSignupMap.set(rawVid, (videoSignupMap.get(rawVid) ?? 0) + 1);
  }

  overview.signupsByVideoPilar = Array.from(videoSignupMap.entries())
    .map(([videoId, count]) => ({ videoId, count }))
    .sort((a, b) => b.count - a.count);

  overview.topBodyZones = Array.from(bodyZoneMap.entries())
    .map(([zone, count]) => ({ zone, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  overview.tentativeDates = Array.from(tentativeDateMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 14);

  if (overview.totals.visitsTotal > 0) {
    overview.totals.conversionWishlistRate = Number(
      (
        (overview.totals.wishlistCount / overview.totals.visitsTotal) *
        100
      ).toFixed(1)
    );
    overview.totals.conversionValoracionRate = Number(
      (
        (overview.totals.valoracionesCount / overview.totals.visitsTotal) *
        100
      ).toFixed(1)
    );
  }

  return overview;
}
