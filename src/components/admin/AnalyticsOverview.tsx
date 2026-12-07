"use client";

import { useEffect, useState } from "react";
import { DateRangeFilter } from "@/components/admin/DateRangeFilter";
import type { AdminAnalyticsOverview } from "@/lib/db/analyticsAdminRepo";
import { adminFetch } from "@/lib/firebase/adminClientApi";
import type { SectionKey, TrafficSource } from "@/lib/types/domain";
import type { DateRangeValue } from "@/lib/utils/dateRange";

const SOURCE_LABELS: Record<TrafficSource, string> = {
  ig: "Instagram",
  wa: "WhatsApp",
  yt: "YouTube",
  tt: "TikTok",
  direct: "Directo",
  other: "Otros",
};

const SECTION_LABELS: Record<SectionKey, string> = {
  hero_mandala: "Hero y Mandala",
  video_pilar: "Video Pilar",
  valoracion_tatuaje: "Valoración de Tatuaje",
  cierre_wishlist: "Cierre Wishlist",
};

const REF_CHANNELS: Array<{ code: "ig" | "wa" | "yt" | "tt"; label: string }> = [
  { code: "ig", label: "Instagram" },
  { code: "wa", label: "WhatsApp" },
  { code: "yt", label: "YouTube" },
  { code: "tt", label: "TikTok" },
];

const RANGE_TITLES: Record<DateRangeValue["preset"], string> = {
  "7d": "RESUMEN ÚLTIMOS 7 DÍAS",
  "15d": "RESUMEN ÚLTIMOS 15 DÍAS",
  "30d": "RESUMEN ÚLTIMOS 30 DÍAS",
  all: "RESUMEN HISTÓRICO",
  custom: "RESUMEN RANGO PERSONALIZADO",
};

export function AnalyticsOverview() {
  const [dateRange, setDateRange] = useState<DateRangeValue>({ preset: "30d" });
  const [overview, setOverview] = useState<AdminAnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedCode, setCopiedCode] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ preset: dateRange.preset });
    if (dateRange.preset === "custom") {
      if (dateRange.from) params.set("from", dateRange.from);
      if (dateRange.to) params.set("to", dateRange.to);
    }

    adminFetch<{ overview: AdminAnalyticsOverview }>(
      `/api/admin/analytics?${params.toString()}`
    )
      .then((res) => {
        if (active) setOverview(res.overview);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar las analíticas."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [dateRange]);

  const handleCopyRefLink = async (code: string) => {
    const base =
      process.env.NEXT_PUBLIC_SITE_URL || "https://tatuandolamente.ink";
    const url = `${base.replace(/\/$/, "")}/?ref=${code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(""), 2200);
    } catch {
      setCopiedCode("");
    }
  };

  if (loading && !overview) {
    return (
      <div className="space-y-8">
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
        <p className="py-8 text-sm text-[var(--ink-light-muted)]">
          Cargando métricas...
        </p>
      </div>
    );
  }

  if (error || !overview) {
    return (
      <div className="space-y-8">
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
        <p className="py-8 text-sm text-[var(--accent-gold)]">
          {error || "Sin datos disponibles."}
        </p>
      </div>
    );
  }

  const maxSource = Math.max(
    1,
    ...Object.values(overview.visitsBySource)
  );
  const maxSection = Math.max(
    1,
    ...Object.values(overview.avgSectionSeconds)
  );

  return (
    <div className="space-y-14">
      <DateRangeFilter value={dateRange} onChange={setDateRange} />

      {!overview.configured ? (
        <p className="border-b border-[var(--hairline-gold)] pb-4 text-sm text-[var(--accent-gold)]">
          Firebase Admin SDK aún no tiene credenciales completas en el servidor; se muestran valores iniciales en cero.
        </p>
      ) : null}

      {/* Indicadores principales */}
      <section aria-label="Resumen de embudo">
        <p className="mb-6 text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
          {RANGE_TITLES[dateRange.preset]}
          {loading ? " · ACTUALIZANDO..." : ""}
        </p>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          <div className="border-b border-[var(--hairline-light)] pb-4">
            <p className="text-xs text-[var(--ink-light-muted)]">Visitas totales</p>
            <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-light)] tabular-nums sm:text-3xl">
              {overview.totals.visitsTotal}
            </p>
          </div>

          <div className="border-b border-[var(--hairline-light)] pb-4">
            <p className="text-xs text-[var(--ink-light-muted)]">Wishlist Mentoría</p>
            <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--accent-gold)] tabular-nums sm:text-3xl">
              {overview.totals.wishlistCount}
            </p>
            <p className="mt-1 text-xs text-[var(--ink-light-muted)]">
              {overview.totals.conversionWishlistRate}% conversión
            </p>
          </div>

          <div className="border-b border-[var(--hairline-light)] pb-4">
            <p className="text-xs text-[var(--ink-light-muted)]">Valoraciones</p>
            <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-light)] tabular-nums sm:text-3xl">
              {overview.totals.valoracionesCount}
            </p>
            <p className="mt-1 text-xs text-[var(--ink-light-muted)]">
              {overview.totals.conversionValoracionRate}% conversión
            </p>
          </div>

          <div className="border-b border-[var(--hairline-light)] pb-4">
            <p className="text-xs text-[var(--ink-light-muted)]">Clics Video Pilar</p>
            <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-light)] tabular-nums sm:text-3xl">
              {overview.totals.videoPilarClicks}
            </p>
          </div>

          <div className="border-b border-[var(--hairline-light)] pb-4">
            <p className="text-xs text-[var(--ink-light-muted)]">Tiempo promedio mandala</p>
            <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--ink-light)] tabular-nums sm:text-3xl">
              {overview.avgMandalaDrawSeconds}s
            </p>
            <p className="mt-1 text-xs text-[var(--ink-light-muted)]">
              {overview.totalMandalaCleared} limpiezas
            </p>
          </div>
        </div>
      </section>

      {/* Origen de visitas + Generador de enlaces ?ref= */}
      <section className="grid gap-12 border-t border-[var(--hairline-gold)] pt-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="mb-6 text-lg font-semibold text-[var(--ink-light)]">
            Origen de visitas
          </h2>
          <div className="space-y-4">
            {(Object.keys(SOURCE_LABELS) as TrafficSource[]).map((src) => {
              const count = overview.visitsBySource[src];
              const pct = Math.round((count / maxSource) * 100);
              return (
                <div
                  key={src}
                  className="border-b border-[var(--hairline-light)] pb-3"
                >
                  <div className="mb-2 flex items-baseline justify-between text-sm">
                    <span className="text-[var(--ink-light)]">
                      {SOURCE_LABELS[src]}
                    </span>
                    <span className="tabular-nums text-[var(--ink-light-muted)]">
                      {count}
                    </span>
                  </div>
                  <div className="h-[2px] w-full bg-[var(--hairline-light)]">
                    <div
                      className="h-full bg-[var(--accent-gold)]"
                      style={{ width: `${count > 0 ? Math.max(4, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6">
          <h2 className="mb-2 text-lg font-semibold text-[var(--ink-light)]">
            Generador de enlaces de seguimiento
          </h2>
          <p className="mb-6 text-sm text-[var(--ink-light-muted)]">
            Comparte estos enlaces en cada red para atribuir visitas y registros de Mentoría con exactitud.
          </p>
          <div className="space-y-3">
            {REF_CHANNELS.map((ch) => (
              <div
                key={ch.code}
                className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline-light)] pb-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--ink-light)]">
                    {ch.label}
                  </p>
                  <p className="truncate text-xs text-[var(--ink-light-muted)]">
                    tatuandolamente.ink/?ref={ch.code}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyRefLink(ch.code)}
                  className="cta-underline text-xs"
                >
                  {copiedCode === ch.code ? "Enlace copiado" : "Copiar enlace"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Atención por sección + Rendimiento por Video Pilar */}
      <section className="grid gap-12 border-t border-[var(--hairline-gold)] pt-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="mb-6 text-lg font-semibold text-[var(--ink-light)]">
            Atención promedio por sección
          </h2>
          <div className="space-y-4">
            {(Object.keys(SECTION_LABELS) as SectionKey[]).map((key) => {
              const sec = overview.avgSectionSeconds[key];
              const pct = Math.round((sec / maxSection) * 100);
              return (
                <div
                  key={key}
                  className="border-b border-[var(--hairline-light)] pb-3"
                >
                  <div className="mb-2 flex items-baseline justify-between text-sm">
                    <span className="text-[var(--ink-light)]">
                      {SECTION_LABELS[key]}
                    </span>
                    <span className="tabular-nums text-[var(--ink-light-muted)]">
                      {sec}s
                    </span>
                  </div>
                  <div className="h-[2px] w-full bg-[var(--hairline-light)]">
                    <div
                      className="h-full bg-[var(--accent-gold)]"
                      style={{ width: `${sec > 0 ? Math.max(4, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6">
          <h2 className="mb-6 text-lg font-semibold text-[var(--ink-light)]">
            Rendimiento YouTube y Video Pilar
          </h2>
          <div className="mb-6 flex flex-wrap gap-8 border-b border-[var(--hairline-light)] pb-4 text-sm">
            <div>
              <span className="text-[var(--ink-light-muted)]">Clics al canal: </span>
              <span className="font-semibold tabular-nums text-[var(--ink-light)]">
                {overview.totals.youtubeChannelClicks}
              </span>
            </div>
            <div>
              <span className="text-[var(--ink-light-muted)]">Simetrías usadas: </span>
              <span className="font-medium text-[var(--ink-light)]">
                {Object.keys(overview.symmetryCounts).length > 0
                  ? Object.entries(overview.symmetryCounts)
                      .map(([k, v]) => `${k} lados (${v})`)
                      .join(" · ")
                  : "Sin registros aún"}
              </span>
            </div>
          </div>

          <p className="mb-3 text-xs tracking-[0.15em] text-[var(--accent-gold)] uppercase">
            Registros de Mentoría por Video Pilar
          </p>
          {overview.signupsByVideoPilar.length === 0 ? (
            <p className="text-sm text-[var(--ink-light-muted)]">
              Sin registros atribuidos todavía.
            </p>
          ) : (
            <div className="space-y-2">
              {overview.signupsByVideoPilar.map((item) => (
                <div
                  key={item.videoId}
                  className="flex items-center justify-between border-b border-[var(--hairline-light)] py-2 text-sm"
                >
                  <span className="truncate text-[var(--ink-light)]">
                    {item.videoId}
                  </span>
                  <span className="tabular-nums text-[var(--accent-gold)]">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Demanda de tatuajes: Zonas y Fechas */}
      <section className="grid gap-12 border-t border-[var(--hairline-gold)] pt-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="mb-6 text-lg font-semibold text-[var(--ink-light)]">
            Zonas del cuerpo más solicitadas
          </h2>
          {overview.topBodyZones.length === 0 ? (
            <p className="text-sm text-[var(--ink-light-muted)]">
              Aún no hay solicitudes de valoración registradas.
            </p>
          ) : (
            <div className="space-y-2">
              {overview.topBodyZones.map((z) => (
                <div
                  key={z.zone}
                  className="flex items-center justify-between border-b border-[var(--hairline-light)] py-2 text-sm"
                >
                  <span className="text-[var(--ink-light)]">{z.zone}</span>
                  <span className="tabular-nums text-[var(--accent-gold)]">
                    {z.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6">
          <h2 className="mb-6 text-lg font-semibold text-[var(--ink-light)]">
            Distribución de fechas tentativas
          </h2>
          {overview.tentativeDates.length === 0 ? (
            <p className="text-sm text-[var(--ink-light-muted)]">
              Aún no hay fechas solicitadas.
            </p>
          ) : (
            <div className="space-y-2">
              {overview.tentativeDates.map((d) => (
                <div
                  key={d.date}
                  className="flex items-center justify-between border-b border-[var(--hairline-light)] py-2 text-sm"
                >
                  <span className="tabular-nums text-[var(--ink-light)]">
                    {d.date}
                  </span>
                  <span className="tabular-nums text-[var(--accent-gold)]">
                    {d.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
