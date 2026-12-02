"use client";

import { useEffect, useMemo, useState } from "react";
import { adminDownloadCsv, adminFetch } from "@/lib/firebase/adminClientApi";
import type { TrafficSource, WishlistMentoriaEntry } from "@/lib/types/domain";

const SOURCE_LABELS: Record<TrafficSource, string> = {
  ig: "Instagram",
  wa: "WhatsApp",
  yt: "YouTube",
  tt: "TikTok",
  direct: "Directo",
  other: "Otros",
};

const EMAIL_STATUS_LABELS: Record<
  WishlistMentoriaEntry["welcomeEmailStatus"],
  string
> = {
  sent: "Enviado",
  pending: "Pendiente",
  failed: "Error envío",
};

export function WishlistTable() {
  const [entries, setEntries] = useState<WishlistMentoriaEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"all" | TrafficSource>("all");
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    adminFetch<{ entries: WishlistMentoriaEntry[] }>("/api/admin/wishlist")
      .then((res) => {
        if (active) setEntries(res.entries);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo cargar la lista del Wishlist."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (sourceFilter !== "all" && entry.source !== sourceFilter) return false;
      if (query && !entry.email.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [entries, search, sourceFilter]);

  const handleExport = async () => {
    setExporting(true);
    setError("");
    try {
      await adminDownloadCsv("wishlist");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo descargar el CSV."
      );
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <p className="py-8 text-sm text-[var(--ink-light-muted)]">
        Cargando registros de Wishlist de Mentoría...
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-2 text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
            EMBUDO MENTORÍA
          </p>
          <h2 className="section-heading text-[var(--ink-light)]">
            Wishlist ({filtered.length})
          </h2>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="cta-gold"
        >
          {exporting ? "Exportando..." : "Exportar CSV"}
        </button>
      </div>

      <div className="grid gap-6 border-b border-[var(--hairline-gold)] pb-6 sm:grid-cols-2 lg:max-w-[44rem]">
        <div>
          <label htmlFor="wishlist-search" className="field-label block mb-1">
            Buscar por correo
          </label>
          <input
            id="wishlist-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar correo..."
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="wishlist-source" className="field-label block mb-1">
            Origen de tráfico
          </label>
          <select
            id="wishlist-source"
            value={sourceFilter}
            onChange={(e) =>
              setSourceFilter(e.target.value as "all" | TrafficSource)
            }
            className="admin-select w-full"
          >
            <option value="all">Todos los orígenes</option>
            {(Object.keys(SOURCE_LABELS) as TrafficSource[]).map((src) => (
              <option key={src} value={src}>
                {SOURCE_LABELS[src]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <p role="status" aria-live="polite" className="field-error">
          {error}
        </p>
      ) : null}

      {filtered.length === 0 ? (
        <p className="py-6 text-sm text-[var(--ink-light-muted)]">
          No hay registros que coincidan con el filtro actual.
        </p>
      ) : (
        <div className="divide-y divide-[var(--hairline-light)] border-b border-[var(--hairline-light)]">
          <div className="hidden grid-cols-12 gap-4 pb-3 text-xs tracking-[0.12em] text-[var(--ink-light-muted)] uppercase md:grid">
            <span className="col-span-5">Correo</span>
            <span className="col-span-2">Origen</span>
            <span className="col-span-2">Video Pilar</span>
            <span className="col-span-1">Correo</span>
            <span className="col-span-2 text-right">Registro</span>
          </div>

          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="grid gap-2 py-4 text-sm md:grid-cols-12 md:items-center md:gap-4"
            >
              <span className="truncate font-medium text-[var(--ink-light)] md:col-span-5">
                {entry.email}
              </span>
              <span className="text-[var(--ink-light-muted)] md:col-span-2">
                {SOURCE_LABELS[entry.source]}
              </span>
              <span className="truncate text-xs text-[var(--ink-light-muted)] md:col-span-2">
                {entry.videoPilarIdAtSignup || "Directo"}
              </span>
              <span
                className={`text-xs md:col-span-1 ${
                  entry.welcomeEmailStatus === "sent"
                    ? "text-[var(--accent-gold)]"
                    : "text-[var(--ink-light-muted)]"
                }`}
              >
                {EMAIL_STATUS_LABELS[entry.welcomeEmailStatus]}
              </span>
              <span className="text-xs tabular-nums text-[var(--ink-light-muted)] md:col-span-2 md:text-right">
                {entry.createdAt.slice(0, 10)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
