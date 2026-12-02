import type { SectionKey, TrafficSource } from "@/lib/types/domain";

const SESSION_STORAGE_KEY = "tlm_session_id";
const SOURCE_STORAGE_KEY = "tlm_traffic_source";

function inferSourceFromUrlAndReferrer(): TrafficSource {
  if (typeof window === "undefined") return "direct";

  const params = new URLSearchParams(window.location.search);
  const refParam = (params.get("ref") ?? params.get("utm_source") ?? "").toLowerCase();

  if (refParam === "ig" || refParam === "instagram") return "ig";
  if (refParam === "wa" || refParam === "whatsapp") return "wa";
  if (refParam === "yt" || refParam === "youtube") return "yt";
  if (refParam === "tt" || refParam === "tiktok") return "tt";

  const referrer = document.referrer.toLowerCase();
  if (referrer.includes("instagram.com")) return "ig";
  if (referrer.includes("whatsapp.com") || referrer.includes("wa.me")) return "wa";
  if (referrer.includes("youtube.com") || referrer.includes("youtu.be")) return "yt";
  if (referrer.includes("tiktok.com")) return "tt";

  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("instagram")) return "ig";
  if (ua.includes("tiktok") || ua.includes("musical_ly")) return "tt";

  if (referrer.length > 0 && !referrer.includes(window.location.hostname.toLowerCase())) {
    return "other";
  }

  return "direct";
}

export function getOrCreateTrackingContext(): {
  sessionId: string;
  source: TrafficSource;
  referrerRaw: string;
  deviceType: "mobile" | "desktop";
} {
  if (typeof window === "undefined") {
    return {
      sessionId: "",
      source: "direct",
      referrerRaw: "",
      deviceType: "desktop",
    };
  }

  let sessionId = window.sessionStorage.getItem(SESSION_STORAGE_KEY) ?? "";
  if (!sessionId) {
    sessionId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, sessionId);
  }

  let source = window.sessionStorage.getItem(SOURCE_STORAGE_KEY) as TrafficSource | null;
  if (!source) {
    source = inferSourceFromUrlAndReferrer();
    window.sessionStorage.setItem(SOURCE_STORAGE_KEY, source);
  }

  const isMobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

  return {
    sessionId,
    source,
    referrerRaw: document.referrer || "",
    deviceType: isMobile ? "mobile" : "desktop",
  };
}

export interface AnalyticsTrackerController {
  recordMandalaDrawMs: (deltaMs: number) => void;
  recordSymmetryUsed: (sides: number) => void;
  recordMandalaCleared: () => void;
  sendCustomEvent: (
    eventName: "video_pilar_click" | "youtube_channel_click" | "video_matriz_click"
  ) => void;
  destroy: () => void;
}

export function startAnalyticsTracker(): AnalyticsTrackerController {
  const ctx = getOrCreateTrackingContext();
  const durations: Record<SectionKey, number> = {
    hero_mandala: 0,
    video_pilar: 0,
    valoracion_tatuaje: 0,
    cierre_wishlist: 0,
  };
  const visibleSections = new Set<SectionKey>();
  const symmetriesUsed = new Set<number>([5]);
  let mandalaDrawMs = 0;
  let mandalaClearedCount = 0;
  let lastTick = performance.now();

  const flushDurations = (useBeacon: boolean) => {
    if (!ctx.sessionId) return;
    const payload = JSON.stringify({
      sessionId: ctx.sessionId,
      source: ctx.source,
      referrerRaw: ctx.referrerRaw,
      deviceType: ctx.deviceType,
      sectionDurationsMs: {
        hero_mandala: Math.round(durations.hero_mandala),
        video_pilar: Math.round(durations.video_pilar),
        valoracion_tatuaje: Math.round(durations.valoracion_tatuaje),
        cierre_wishlist: Math.round(durations.cierre_wishlist),
      },
      mandalaDrawMs: Math.round(mandalaDrawMs),
      mandalaSymmetryUsed: Array.from(symmetriesUsed),
      mandalaClearedCount,
      eventName: "session_heartbeat" as const,
    });

    if (useBeacon && typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon(
        "/api/analytics",
        new Blob([payload], { type: "application/json" })
      );
      return;
    }

    void fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => undefined);
  };

  const accumulateActiveTime = () => {
    const now = performance.now();
    if (document.visibilityState === "visible") {
      const elapsed = Math.min(now - lastTick, 5000);
      for (const key of visibleSections) {
        durations[key] += elapsed;
      }
    }
    lastTick = now;
  };

  const observer = new IntersectionObserver(
    (entries) => {
      accumulateActiveTime();
      for (const entry of entries) {
        const key = entry.target.getAttribute("data-section") as SectionKey | null;
        if (!key) continue;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          visibleSections.add(key);
        } else {
          visibleSections.delete(key);
        }
      }
    },
    { threshold: [0.35] }
  );

  document.querySelectorAll("[data-section]").forEach((el) => observer.observe(el));

  const tickInterval = window.setInterval(() => {
    accumulateActiveTime();
  }, 1000);

  const flushInterval = window.setInterval(() => {
    accumulateActiveTime();
    flushDurations(false);
  }, 15_000);

  const handleVisibilityChange = () => {
    accumulateActiveTime();
    if (document.visibilityState === "hidden") {
      flushDurations(true);
    }
  };

  document.addEventListener("visibilitychange", handleVisibilityChange);

  return {
    recordMandalaDrawMs: (deltaMs: number) => {
      if (deltaMs > 0 && deltaMs < 1000) {
        mandalaDrawMs += deltaMs;
      }
    },
    recordSymmetryUsed: (sides: number) => {
      if (sides >= 5 && sides <= 9) {
        symmetriesUsed.add(sides);
      }
    },
    recordMandalaCleared: () => {
      mandalaClearedCount += 1;
    },
    sendCustomEvent: (eventName) => {
      if (!ctx.sessionId) return;
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: ctx.sessionId,
          source: ctx.source,
          deviceType: ctx.deviceType,
          eventName,
        }),
        keepalive: true,
      }).catch(() => undefined);
    },
    destroy: () => {
      accumulateActiveTime();
      flushDurations(true);
      observer.disconnect();
      window.clearInterval(tickInterval);
      window.clearInterval(flushInterval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    },
  };
}
