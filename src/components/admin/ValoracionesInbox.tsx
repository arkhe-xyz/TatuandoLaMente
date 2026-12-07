"use client";

import { useEffect, useMemo, useState } from "react";
import { DateRangeFilter } from "@/components/admin/DateRangeFilter";
import { adminDownloadCsv, adminFetch } from "@/lib/firebase/adminClientApi";
import type {
  ValoracionStatus,
  ValoracionTatuajeEntry,
} from "@/lib/types/domain";
import {
  isIsoInDateBounds,
  resolveDateBounds,
  type DateRangeValue,
} from "@/lib/utils/dateRange";

const STATUS_OPTIONS: Array<{ value: ValoracionStatus; label: string }> = [
  { value: "nuevo", label: "Nuevo" },
  { value: "contactado", label: "Contactado" },
  { value: "agendado", label: "Agendado" },
  { value: "cerrado", label: "Cerrado" },
];

function buildWhatsAppUrl(entry: ValoracionTatuajeEntry): string {
  const digits = entry.telefono.replace(/\D/g, "");
  const normalized = digits.length === 10 ? `52${digits}` : digits;
  const text = `Hola ${entry.nombre}, recibí tu solicitud de valoración en Tatuando La Mente para la fecha tentativa ${entry.fechaTentativa} (${entry.lugarCuerpo}).`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function ValoracionesInbox() {
  const [entries, setEntries] = useState<ValoracionTatuajeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ValoracionStatus>(
    "all"
  );
  const [dateRange, setDateRange] = useState<DateRangeValue>({ preset: "all" });
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string>("");
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    adminFetch<{ entries: ValoracionTatuajeEntry[] }>("/api/admin/valoraciones")
      .then((res) => {
        if (!active) return;
        setEntries(res.entries);
        const notesInit: Record<string, string> = {};
        for (const item of res.entries) {
          notesInit[item.id] = item.adminNotes ?? "";
        }
        setDraftNotes(notesInit);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo cargar la bandeja de valoraciones."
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
    const bounds = resolveDateBounds(dateRange);
    return entries.filter((entry) => {
      if (statusFilter !== "all" && entry.status !== statusFilter) return false;
      return isIsoInDateBounds(entry.createdAt, bounds);
    });
  }, [entries, statusFilter, dateRange]);

  const handleUpdate = async (
    id: string,
    nextStatus: ValoracionStatus,
    notes: string
  ) => {
    setSavingId(id);
    setError("");
    try {
      await adminFetch<{ ok: boolean }>("/api/admin/valoraciones", {
        method: "PATCH",
        body: JSON.stringify({
          id,
          status: nextStatus,
          adminNotes: notes,
        }),
      });
      setEntries((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: nextStatus, adminNotes: notes }
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar la valoración."
      );
    } finally {
      setSavingId("");
    }
  };

  const handleExport = async () => {
    setExporting(true);
    setError("");
    try {
      await adminDownloadCsv("valoraciones");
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
        Cargando bandeja de valoraciones...
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-2 text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
            EMBUDO TATUAJES (SIN CORREO)
          </p>
          <h2 className="section-heading text-[var(--ink-light)]">
            Valoraciones ({filtered.length})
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

      {/* Filtro por estatus */}
      <div
        role="tablist"
        aria-label="Filtrar valoraciones por estatus"
        className="flex flex-wrap gap-5 border-b border-[var(--hairline-gold)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === "all"}
          onClick={() => setStatusFilter("all")}
          className="admin-tab"
        >
          Todas ({entries.length})
        </button>
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={statusFilter === opt.value}
            onClick={() => setStatusFilter(opt.value)}
            className="admin-tab"
          >
            {opt.label}
          </button>
        ))}
      </div>

      {error ? (
        <p role="status" aria-live="polite" className="field-error">
          {error}
        </p>
      ) : null}

      {filtered.length === 0 ? (
        <p className="py-6 text-sm text-[var(--ink-light-muted)]">
          No hay solicitudes en este estatus.
        </p>
      ) : (
        <div className="divide-y divide-[var(--hairline-gold)] border-b border-[var(--hairline-gold)]">
          {filtered.map((entry) => {
            const notesVal = draftNotes[entry.id] ?? "";
            const isSaving = savingId === entry.id;
            return (
              <article
                key={entry.id}
                className="grid gap-8 py-8 lg:grid-cols-12"
              >
                <div className="space-y-3 lg:col-span-7">
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <h3 className="text-xl font-semibold text-[var(--ink-light)]">
                      {entry.nombre}
                    </h3>
                    <span className="text-xs tabular-nums text-[var(--ink-light-muted)]">
                      Recibida: {entry.createdAt.slice(0, 10)} · Origen: {entry.source}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
                    <span className="text-[var(--ink-light-muted)]">
                      Teléfono:{" "}
                      <strong className="font-medium text-[var(--ink-light)]">
                        {entry.telefono}
                      </strong>
                    </span>
                    <span className="text-[var(--ink-light-muted)]">
                      Fecha tentativa:{" "}
                      <strong className="font-medium text-[var(--accent-gold)] tabular-nums">
                        {entry.fechaTentativa}
                      </strong>
                    </span>
                    <span className="text-[var(--ink-light-muted)]">
                      Zona:{" "}
                      <strong className="font-medium text-[var(--ink-light)]">
                        {entry.lugarCuerpo}
                      </strong>
                    </span>
                  </div>

                  <p className="pt-2 text-sm leading-relaxed text-[var(--ink-light-muted)]">
                    {entry.descripcionIdea}
                  </p>
                </div>

                <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                    <div>
                      <label
                        htmlFor={`status-${entry.id}`}
                        className="field-label mb-1 block"
                      >
                        Estatus
                      </label>
                      <select
                        id={`status-${entry.id}`}
                        value={entry.status}
                        disabled={isSaving}
                        onChange={(e) =>
                          handleUpdate(
                            entry.id,
                            e.target.value as ValoracionStatus,
                            notesVal
                          )
                        }
                        className="admin-select w-full"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`notes-${entry.id}`}
                        className="field-label mb-1 block"
                      >
                        Notas internas
                      </label>
                      <input
                        id={`notes-${entry.id}`}
                        type="text"
                        maxLength={500}
                        placeholder="Agregar nota rápida..."
                        value={notesVal}
                        onChange={(e) =>
                          setDraftNotes((prev) => ({
                            ...prev,
                            [entry.id]: e.target.value,
                          }))
                        }
                        className="field-input"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 pt-2">
                    <a
                      href={buildWhatsAppUrl(entry)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cta-gold"
                    >
                      Escribir por WhatsApp
                    </a>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() =>
                        handleUpdate(entry.id, entry.status, notesVal)
                      }
                      className="cta-underline"
                    >
                      {isSaving ? "Guardando..." : "Guardar nota"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
