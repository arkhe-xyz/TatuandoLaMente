"use client";

import { useEffect, useMemo, useState } from "react";
import { DateRangeFilter } from "@/components/admin/DateRangeFilter";
import { adminDownloadCsv, adminFetch } from "@/lib/firebase/adminClientApi";
import type {
  SiteConfigLanding,
  TrafficSource,
  WishlistMentoriaEntry,
} from "@/lib/types/domain";
import {
  isIsoInDateBounds,
  resolveDateBounds,
  type DateRangeValue,
} from "@/lib/utils/dateRange";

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

const DEFAULT_CATEGORIES = ["General", "Prioritario", "VIP"];

export function WishlistTable({
  categories: externalCategories,
  onCategoriesUpdated,
}: {
  categories?: string[];
  onCategoriesUpdated?: (next: string[]) => void;
}) {
  const [entries, setEntries] = useState<WishlistMentoriaEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"all" | TrafficSource>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [dateRange, setDateRange] = useState<DateRangeValue>({ preset: "all" });
  const [newCategory, setNewCategory] = useState("");
  const [savingCategoryId, setSavingCategoryId] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);
  const [exporting, setExporting] = useState(false);

  const categories =
    externalCategories && externalCategories.length > 0
      ? externalCategories
      : DEFAULT_CATEGORIES;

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
    const bounds = resolveDateBounds(dateRange);
    return entries.filter((entry) => {
      if (sourceFilter !== "all" && entry.source !== sourceFilter) return false;
      const entryCat = entry.category || "General";
      if (categoryFilter !== "all" && entryCat !== categoryFilter) return false;
      if (query && !entry.email.toLowerCase().includes(query)) return false;
      return isIsoInDateBounds(entry.createdAt, bounds);
    });
  }, [entries, search, sourceFilter, categoryFilter, dateRange]);

  const handleEntryCategoryChange = async (id: string, nextCategory: string) => {
    setSavingCategoryId(id);
    setError("");
    try {
      await adminFetch<{ ok: boolean }>("/api/admin/wishlist", {
        method: "PATCH",
        body: JSON.stringify({ id, category: nextCategory }),
      });
      setEntries((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, category: nextCategory } : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar la categoría."
      );
    } finally {
      setSavingCategoryId("");
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setNewCategory("");
      return;
    }
    setAddingCategory(true);
    setError("");
    const nextList = [...categories, trimmed];
    try {
      const res = await adminFetch<{ config: SiteConfigLanding }>("/api/config", {
        method: "PATCH",
        body: JSON.stringify({ wishlistCategories: nextList }),
      });
      onCategoriesUpdated?.(res.config.wishlistCategories ?? nextList);
      setNewCategory("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo agregar la categoría."
      );
    } finally {
      setAddingCategory(false);
    }
  };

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

      <DateRangeFilter value={dateRange} onChange={setDateRange} />

      <div className="grid gap-6 border-b border-[var(--hairline-gold)] pb-6 sm:grid-cols-2 lg:grid-cols-4">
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

        <div>
          <label htmlFor="wishlist-category-filter" className="field-label block mb-1">
            Categoría
          </label>
          <select
            id="wishlist-category-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="admin-select w-full"
          >
            <option value="all">Todas las categorías</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handleAddCategory} className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <label htmlFor="new-wishlist-cat" className="field-label block mb-1">
              Nueva categoría
            </label>
            <input
              id="new-wishlist-cat"
              type="text"
              maxLength={40}
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Ej. Mentoría 1:1"
              className="field-input"
            />
          </div>
          <button
            type="submit"
            disabled={addingCategory || !newCategory.trim()}
            className="cta-underline shrink-0 pb-2 text-xs"
          >
            {addingCategory ? "..." : "Agregar"}
          </button>
        </form>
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
            <span className="col-span-4">Correo</span>
            <span className="col-span-2">Categoría</span>
            <span className="col-span-2">Origen</span>
            <span className="col-span-2">Video Pilar</span>
            <span className="col-span-2 text-right">Estado / Registro</span>
          </div>

          {filtered.map((entry) => {
            const currentCat = entry.category || "General";
            const catOptions = categories.includes(currentCat)
              ? categories
              : [currentCat, ...categories];
            return (
              <div
                key={entry.id}
                className="grid gap-2 py-4 text-sm md:grid-cols-12 md:items-center md:gap-4"
              >
                <span className="truncate font-medium text-[var(--ink-light)] md:col-span-4">
                  {entry.email}
                </span>
                <div className="md:col-span-2">
                  <select
                    aria-label={`Categoría para ${entry.email}`}
                    value={currentCat}
                    disabled={savingCategoryId === entry.id}
                    onChange={(e) =>
                      handleEntryCategoryChange(entry.id, e.target.value)
                    }
                    className="admin-select w-full py-1 text-xs"
                  >
                    {catOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="text-[var(--ink-light-muted)] md:col-span-2">
                  {SOURCE_LABELS[entry.source]}
                </span>
                <span className="truncate text-xs text-[var(--ink-light-muted)] md:col-span-2">
                  {entry.videoPilarIdAtSignup || "Directo"}
                </span>
                <div className="flex items-center justify-between gap-2 text-xs md:col-span-2 md:justify-end">
                  <span
                    className={
                      entry.welcomeEmailStatus === "sent"
                        ? "text-[var(--accent-gold)]"
                        : "text-[var(--ink-light-muted)]"
                    }
                  >
                    {EMAIL_STATUS_LABELS[entry.welcomeEmailStatus]}
                  </span>
                  <span className="tabular-nums text-[var(--ink-light-muted)]">
                    {entry.createdAt.slice(0, 10)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
