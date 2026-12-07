"use client";

import { useEffect, useMemo, useState } from "react";
import { adminFetch } from "@/lib/firebase/adminClientApi";
import type {
  BulkEmailCampaign,
  EmailSequenceStep,
  WishlistMentoriaEntry,
} from "@/lib/types/domain";

const DEFAULT_CATEGORIES = ["General", "Prioritario", "VIP"];

const CAMPAIGN_STATUS_LABELS: Record<BulkEmailCampaign["status"], string> = {
  draft: "Borrador",
  scheduled: "Programado",
  processing: "Procesando",
  sent: "Enviado",
  failed: "Error",
};

type CampaignFilter = "all" | "draft" | "scheduled" | "sent";

function parseParagraphs(raw: string): string[] {
  return raw
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 8);
}

export function EmailCampaignsManager({
  categories: externalCategories,
}: {
  categories?: string[];
}) {
  const categories =
    externalCategories && externalCategories.length > 0
      ? externalCategories
      : DEFAULT_CATEGORIES;

  const [campaigns, setCampaigns] = useState<BulkEmailCampaign[]>([]);
  const [steps, setSteps] = useState<EmailSequenceStep[]>([]);
  const [wishlist, setWishlist] = useState<WishlistMentoriaEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  // Estado formulario Bulk / Borradores (Columna Izquierda)
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingCampaignId, setEditingCampaignId] = useState<string | null>(
    null
  );
  const [targetType, setTargetType] = useState<"all" | "categories">("all");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    categories[0] ?? "General",
  ]);
  const [bulkSubject, setBulkSubject] = useState("");
  const [bulkGreeting, setBulkGreeting] = useState("Hola,");
  const [bulkBody, setBulkBody] = useState("");
  const [bulkCtaLabel, setBulkCtaLabel] = useState("");
  const [bulkCtaUrl, setBulkCtaUrl] = useState("");
  const [sendNow, setSendNow] = useState(true);
  const [scheduledFor, setScheduledFor] = useState("");
  const [savingCampaign, setSavingCampaign] = useState(false);
  const [campaignFilter, setCampaignFilter] = useState<CampaignFilter>("all");

  // Estado Camino de Correos (Columna Derecha)
  const [stepEditorOpen, setStepEditorOpen] = useState(false);
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [stepDelayDays, setStepDelayDays] = useState<number>(3);
  const [stepEnabled, setStepEnabled] = useState<boolean>(true);
  const [stepSubject, setStepSubject] = useState("");
  const [stepGreeting, setStepGreeting] = useState("Hola,");
  const [stepBody, setStepBody] = useState("");
  const [stepCtaLabel, setStepCtaLabel] = useState("");
  const [stepCtaUrl, setStepCtaUrl] = useState("");
  const [savingStep, setSavingStep] = useState(false);
  const [runningCron, setRunningCron] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [emailsRes, wishlistRes] = await Promise.all([
        adminFetch<{
          campaigns: BulkEmailCampaign[];
          sequenceSteps: EmailSequenceStep[];
        }>("/api/admin/emails"),
        adminFetch<{ entries: WishlistMentoriaEntry[] }>("/api/admin/wishlist"),
      ]);
      setCampaigns(emailsRes.campaigns);
      setSteps(emailsRes.sequenceSteps);
      setWishlist(wishlistRes.entries);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar las campañas y secuencias."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const recipientCount = useMemo(() => {
    if (targetType === "all") return wishlist.length;
    return wishlist.filter((entry) =>
      selectedCategories.includes(entry.category || "General")
    ).length;
  }, [wishlist, targetType, selectedCategories]);

  const filteredCampaigns = useMemo(() => {
    if (campaignFilter === "all") return campaigns;
    if (campaignFilter === "sent") {
      return campaigns.filter(
        (c) => c.status === "sent" || c.status === "failed"
      );
    }
    return campaigns.filter((c) => c.status === campaignFilter);
  }, [campaigns, campaignFilter]);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const resetCampaignForm = (keepOpen = false) => {
    setEditingCampaignId(null);
    setTargetType("all");
    setSelectedCategories([categories[0] ?? "General"]);
    setBulkSubject("");
    setBulkGreeting("Hola,");
    setBulkBody("");
    setBulkCtaLabel("");
    setBulkCtaUrl("");
    setSendNow(true);
    setScheduledFor("");
    setError("");
    setStatusMessage("");
    setComposerOpen(keepOpen);
  };

  const loadCampaignIntoEditor = (
    campaign: BulkEmailCampaign,
    asCopy: boolean
  ) => {
    setEditingCampaignId(asCopy ? null : campaign.id);
    setTargetType(campaign.targetType);
    setSelectedCategories(
      campaign.categories.length > 0
        ? campaign.categories
        : [categories[0] ?? "General"]
    );
    setBulkSubject(campaign.subject);
    setBulkGreeting(campaign.greeting);
    setBulkBody(campaign.bodyParagraphs.join("\n\n"));
    setBulkCtaLabel(campaign.ctaLabel);
    setBulkCtaUrl(campaign.ctaUrl);
    if (!asCopy && campaign.status === "scheduled" && campaign.scheduledFor) {
      setSendNow(false);
      setScheduledFor(campaign.scheduledFor.slice(0, 16));
    } else {
      setSendNow(true);
      setScheduledFor("");
    }
    setComposerOpen(true);
    setError("");
    setStatusMessage(
      asCopy
        ? "Correo copiado como nuevo borrador."
        : "Borrador cargado en el editor."
    );
  };

  const submitCampaign = async (mode: "draft" | "send_now" | "schedule") => {
    setError("");
    setStatusMessage("");

    const paragraphs = parseParagraphs(bulkBody);
    if (paragraphs.length === 0) {
      setError("Escribe al menos un párrafo para el correo.");
      return;
    }
    if (targetType === "categories" && selectedCategories.length === 0) {
      setError("Selecciona al menos una categoría de destinatarios.");
      return;
    }
    if (mode === "schedule" && !scheduledFor) {
      setError("Selecciona fecha y hora para programar el envío.");
      return;
    }

    setSavingCampaign(true);
    try {
      const res = await adminFetch<{ campaign: BulkEmailCampaign }>(
        "/api/admin/emails",
        {
          method: "POST",
          body: JSON.stringify({
            action: "create_bulk",
            ...(editingCampaignId ? { id: editingCampaignId } : {}),
            targetType,
            categories: targetType === "categories" ? selectedCategories : [],
            subject: bulkSubject.trim(),
            greeting: bulkGreeting.trim(),
            bodyParagraphs: paragraphs,
            ctaLabel: bulkCtaLabel.trim(),
            ctaUrl: bulkCtaUrl.trim(),
            mode,
            scheduledFor:
              mode === "schedule"
                ? new Date(scheduledFor).toISOString()
                : undefined,
          }),
        }
      );

      setCampaigns((prev) => {
        const without = prev.filter((item) => item.id !== res.campaign.id);
        return [res.campaign, ...without];
      });

      if (mode === "draft") {
        setEditingCampaignId(res.campaign.id);
        setStatusMessage("Borrador guardado correctamente.");
      } else {
        resetCampaignForm();
        setStatusMessage(
          mode === "send_now"
            ? `Envío completado: ${res.campaign.sentCount} enviados (${res.campaign.failedCount} fallidos).`
            : "Envío programado correctamente."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo procesar el correo."
      );
    } finally {
      setSavingCampaign(false);
    }
  };

  const handleBulkFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitCampaign(sendNow ? "send_now" : "schedule");
  };

  const handleDeleteCampaign = async (campaignId: string) => {
    setError("");
    setStatusMessage("");
    try {
      await adminFetch<{ ok: boolean }>(
        `/api/admin/emails?campaignId=${encodeURIComponent(campaignId)}`,
        { method: "DELETE" }
      );
      setCampaigns((prev) => prev.filter((item) => item.id !== campaignId));
      if (editingCampaignId === campaignId) resetCampaignForm();
      setStatusMessage("Correo eliminado.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo eliminar el correo."
      );
    }
  };

  const startEditStep = (step: EmailSequenceStep) => {
    setEditingStepId(step.id);
    setStepDelayDays(step.delayDays);
    setStepEnabled(step.enabled);
    setStepSubject(step.subject);
    setStepGreeting(step.greeting);
    setStepBody(step.bodyParagraphs.join("\n\n"));
    setStepCtaLabel(step.ctaLabel);
    setStepCtaUrl(step.ctaUrl);
    setStepEditorOpen(true);
  };

  const resetStepForm = (keepOpen = false) => {
    setEditingStepId(null);
    setStepDelayDays(3);
    setStepEnabled(true);
    setStepSubject("");
    setStepGreeting("Hola,");
    setStepBody("");
    setStepCtaLabel("");
    setStepCtaUrl("");
    setStepEditorOpen(keepOpen);
  };

  const handleSaveStep = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setStatusMessage("");

    const paragraphs = parseParagraphs(stepBody);
    if (paragraphs.length === 0) {
      setError("Escribe al menos un párrafo para el paso de la secuencia.");
      return;
    }

    setSavingStep(true);
    try {
      const res = await adminFetch<{ step: EmailSequenceStep }>(
        "/api/admin/emails",
        {
          method: "POST",
          body: JSON.stringify({
            action: "save_step",
            ...(editingStepId ? { id: editingStepId } : {}),
            delayDays: Number(stepDelayDays),
            enabled: stepEnabled,
            subject: stepSubject.trim(),
            greeting: stepGreeting.trim(),
            bodyParagraphs: paragraphs,
            ctaLabel: stepCtaLabel.trim(),
            ctaUrl: stepCtaUrl.trim(),
          }),
        }
      );

      setSteps((prev) => {
        const filtered = prev.filter((item) => item.id !== res.step.id);
        return [...filtered, res.step].sort((a, b) => a.delayDays - b.delayDays);
      });
      resetStepForm();
      setStatusMessage("Paso del Camino de Correos guardado.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar el paso de la secuencia."
      );
    } finally {
      setSavingStep(false);
    }
  };

  const handleDeleteStep = async (stepId: string) => {
    setError("");
    setStatusMessage("");
    try {
      await adminFetch<{ ok: boolean }>(
        `/api/admin/emails?stepId=${encodeURIComponent(stepId)}`,
        { method: "DELETE" }
      );
      setSteps((prev) => prev.filter((item) => item.id !== stepId));
      if (editingStepId === stepId) resetStepForm();
      setStatusMessage("Paso eliminado del Camino de Correos.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo eliminar el paso."
      );
    }
  };

  const handleRunPendingNow = async () => {
    setRunningCron(true);
    setError("");
    setStatusMessage("");
    try {
      const res = await adminFetch<{
        summary: {
          campaignsProcessed: number;
          sequenceEmailsSent: number;
          sequenceEmailsFailed: number;
        };
      }>("/api/admin/emails", {
        method: "POST",
        body: JSON.stringify({ action: "run_now" }),
      });
      await loadData();
      setStatusMessage(
        `Proceso ejecutado: ${res.summary.campaignsProcessed} campañas programadas y ${res.summary.sequenceEmailsSent} correos de secuencia enviados.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron procesar los envíos pendientes."
      );
    } finally {
      setRunningCron(false);
    }
  };

  if (loading) {
    return (
      <p className="py-8 text-sm text-[var(--ink-light-muted)]">
        Cargando envíos y Camino de Correos...
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {error ? (
        <p role="status" aria-live="polite" className="field-error">
          {error}
        </p>
      ) : null}

      {statusMessage ? (
        <p role="status" aria-live="polite" className="text-sm text-[var(--accent-gold)]">
          {statusMessage}
        </p>
      ) : null}

      <div className="grid gap-12 lg:grid-cols-12">
        {/* Columna izquierda: Crear correo para el Wishlist + Borradores y Correos guardados */}
        <section className="space-y-10 lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hairline-gold)] pb-4">
            <div>
              <p className="mb-2 text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
                ENVÍO MASIVO Y PROGRAMADO
              </p>
              <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--ink-light)]">
                {editingCampaignId
                  ? "Editando correo guardado"
                  : "Crear correo para el Wishlist"}
              </h3>
            </div>

            <button
              type="button"
              onClick={() =>
                composerOpen ? resetCampaignForm(false) : resetCampaignForm(true)
              }
              className="cta-gold text-xs"
            >
              {composerOpen ? "Cerrar editor" : "Crear nuevo correo"}
            </button>
          </div>

          {composerOpen ? (
          <form onSubmit={handleBulkFormSubmit} className="space-y-6">
            <div className="space-y-3 border-b border-[var(--hairline-light)] pb-5">
              <p className="field-label">
                Destinatarios ({recipientCount} correos)
              </p>
              <div className="flex flex-wrap gap-6 text-sm">
                <label className="flex cursor-pointer items-center gap-2 text-[var(--ink-light)]">
                  <input
                    type="radio"
                    name="bulk-target"
                    checked={targetType === "all"}
                    onChange={() => setTargetType("all")}
                    className="accent-[var(--accent-gold)]"
                  />
                  <span>Todos los correos ({wishlist.length})</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-[var(--ink-light)]">
                  <input
                    type="radio"
                    name="bulk-target"
                    checked={targetType === "categories"}
                    onChange={() => setTargetType("categories")}
                    className="accent-[var(--accent-gold)]"
                  />
                  <span>Por categoría</span>
                </label>
              </div>

              {targetType === "categories" ? (
                <div className="flex flex-wrap gap-3 pt-2">
                  {categories.map((cat) => {
                    const active = selectedCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        aria-pressed={active}
                        className={`min-h-[36px] cursor-pointer border-b px-2 text-xs transition-colors ${
                          active
                            ? "border-[var(--accent-gold)] font-semibold text-[var(--accent-gold)]"
                            : "border-[var(--hairline-light)] text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <div>
              <label htmlFor="bulk-subject" className="field-label block mb-1">
                Asunto del correo
              </label>
              <input
                id="bulk-subject"
                type="text"
                required
                maxLength={140}
                value={bulkSubject}
                onChange={(e) => setBulkSubject(e.target.value)}
                placeholder="Ej. Novedades de la Mentoría"
                className="field-input"
              />
            </div>

            <div>
              <label htmlFor="bulk-greeting" className="field-label block mb-1">
                Saludo inicial
              </label>
              <input
                id="bulk-greeting"
                type="text"
                required
                maxLength={80}
                value={bulkGreeting}
                onChange={(e) => setBulkGreeting(e.target.value)}
                className="field-input"
              />
            </div>

            <div>
              <label htmlFor="bulk-body" className="field-label block mb-1">
                Mensaje (separa párrafos con una línea en blanco)
              </label>
              <textarea
                id="bulk-body"
                rows={5}
                required
                value={bulkBody}
                onChange={(e) => setBulkBody(e.target.value)}
                placeholder="Escribe el contenido del correo..."
                className="field-input resize-y"
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="bulk-cta-label"
                  className="field-label block mb-1"
                >
                  Texto del botón (opcional)
                </label>
                <input
                  id="bulk-cta-label"
                  type="text"
                  maxLength={60}
                  value={bulkCtaLabel}
                  onChange={(e) => setBulkCtaLabel(e.target.value)}
                  placeholder="Ej. Ver contenido"
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="bulk-cta-url" className="field-label block mb-1">
                  Enlace del botón (https://...)
                </label>
                <input
                  id="bulk-cta-url"
                  type="url"
                  maxLength={500}
                  value={bulkCtaUrl}
                  onChange={(e) => setBulkCtaUrl(e.target.value)}
                  placeholder="https://tatuandolamente.ink"
                  className="field-input"
                />
              </div>
            </div>

            <div className="space-y-3 border-b border-[var(--hairline-light)] pb-5">
              <p className="field-label">Momento de envío</p>
              <div className="flex flex-wrap gap-6 text-sm">
                <label className="flex cursor-pointer items-center gap-2 text-[var(--ink-light)]">
                  <input
                    type="radio"
                    name="bulk-timing"
                    checked={sendNow}
                    onChange={() => setSendNow(true)}
                    className="accent-[var(--accent-gold)]"
                  />
                  <span>Enviar ahora</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-[var(--ink-light)]">
                  <input
                    type="radio"
                    name="bulk-timing"
                    checked={!sendNow}
                    onChange={() => setSendNow(false)}
                    className="accent-[var(--accent-gold)]"
                  />
                  <span>Programar fecha y hora</span>
                </label>
              </div>

              {!sendNow ? (
                <div className="max-w-[18rem] pt-2">
                  <input
                    type="datetime-local"
                    value={scheduledFor}
                    onChange={(e) => setScheduledFor(e.target.value)}
                    className="field-input text-sm"
                  />
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="submit"
                disabled={savingCampaign || recipientCount === 0}
                className="btn-gold"
              >
                {savingCampaign
                  ? "Procesando..."
                  : sendNow
                    ? `Enviar a ${recipientCount} correos`
                    : "Programar envío"}
              </button>

              <button
                type="button"
                disabled={savingCampaign}
                onClick={() => void submitCampaign("draft")}
                className="cta-underline text-xs"
              >
                {editingCampaignId ? "Actualizar borrador" : "Guardar borrador"}
              </button>

              <button
                type="button"
                onClick={() => resetCampaignForm(false)}
                className="cursor-pointer text-xs text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
              >
                Cancelar
              </button>
            </div>
          </form>
          ) : null}

          {/* Correos creados y borradores categorizados */}
          <div className="space-y-4 border-t border-[var(--hairline-gold)] pt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs font-medium tracking-[0.16em] text-[var(--accent-gold)] uppercase">
                Correos guardados ({filteredCampaigns.length})
              </p>

              <div
                role="group"
                aria-label="Filtrar correos guardados"
                className="flex flex-wrap gap-4 text-xs"
              >
                {(
                  [
                    { id: "all", label: "Todos" },
                    { id: "draft", label: "Borradores" },
                    { id: "scheduled", label: "Programados" },
                    { id: "sent", label: "Enviados" },
                  ] as Array<{ id: CampaignFilter; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCampaignFilter(tab.id)}
                    className={`cursor-pointer border-b pb-0.5 transition-colors ${
                      campaignFilter === tab.id
                        ? "border-[var(--accent-gold)] font-semibold text-[var(--accent-gold)]"
                        : "border-transparent text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredCampaigns.length === 0 ? (
              <p className="py-4 text-sm text-[var(--ink-light-muted)]">
                No hay correos en esta categoría todavía.
              </p>
            ) : (
              <div className="divide-y divide-[var(--hairline-light)] border-b border-[var(--hairline-light)]">
                {filteredCampaigns.map((c) => (
                  <div key={c.id} className="space-y-2 py-4 text-sm">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <span className="font-medium text-[var(--ink-light)]">
                        {c.subject}
                      </span>
                      <span
                        className={`text-xs ${
                          c.status === "sent" || c.status === "scheduled"
                            ? "text-[var(--accent-gold)]"
                            : "text-[var(--ink-light-muted)]"
                        }`}
                      >
                        {CAMPAIGN_STATUS_LABELS[c.status]}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-light-muted)]">
                      <span>
                        {c.targetType === "all"
                          ? "Todos"
                          : c.categories.join(", ")}
                        {c.status === "scheduled" && c.scheduledFor
                          ? ` · Prog: ${c.scheduledFor.slice(0, 16).replace("T", " ")}`
                          : c.status === "sent"
                            ? ` · ${c.sentCount}/${c.recipientCount} enviados`
                            : ""}
                      </span>

                      <div className="flex items-center gap-4">
                        {c.status === "draft" || c.status === "scheduled" ? (
                          <button
                            type="button"
                            onClick={() => loadCampaignIntoEditor(c, false)}
                            className="cta-underline"
                          >
                            Editar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => loadCampaignIntoEditor(c, true)}
                            className="cta-underline"
                          >
                            Duplicar
                          </button>
                        )}
                        {c.status === "draft" ? (
                          <button
                            type="button"
                            onClick={() => void handleDeleteCampaign(c.id)}
                            className="cursor-pointer text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
                          >
                            Eliminar
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Columna derecha: Camino de Correos agendado */}
        <section className="space-y-8 border-t border-[var(--hairline-gold)] pt-10 lg:col-span-5 lg:border-t-0 lg:border-l lg:border-[var(--hairline-light)] lg:pt-0 lg:pl-10">
          <div className="space-y-3 border-b border-[var(--hairline-gold)] pb-4">
            <p className="text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
              CAMINO AGENDADO
            </p>
            <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--ink-light)]">
              Camino de Correos
            </h3>
            <p className="text-xs leading-relaxed text-[var(--ink-light-muted)]">
              Secuencia automática después del correo de bienvenida según los días desde el registro.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() =>
                  stepEditorOpen ? resetStepForm(false) : resetStepForm(true)
                }
                className="cta-gold text-xs"
              >
                {stepEditorOpen ? "Cerrar paso" : "Agregar paso"}
              </button>
              <button
                type="button"
                onClick={handleRunPendingNow}
                disabled={runningCron}
                className="cta-underline text-xs"
              >
                {runningCron
                  ? "Procesando..."
                  : "Procesar envíos pendientes ahora"}
              </button>
            </div>
          </div>

          {steps.length === 0 ? (
            <p className="border-b border-[var(--hairline-light)] pb-6 text-sm text-[var(--ink-light-muted)]">
              No hay correos agendados aún.
            </p>
          ) : (
            <div className="divide-y divide-[var(--hairline-light)] border-b border-[var(--hairline-light)]">
              {steps.map((step) => (
                <div key={step.id} className="space-y-2 py-4 text-sm">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-medium text-[var(--ink-light)]">
                      Día +{step.delayDays}: {step.subject}
                    </p>
                    <span
                      className={`shrink-0 text-xs ${
                        step.enabled
                          ? "text-[var(--accent-gold)]"
                          : "text-[var(--ink-light-muted)]"
                      }`}
                    >
                      {step.enabled ? "Activo" : "Pausado"}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-light-muted)]">
                    {step.bodyParagraphs[0]?.slice(0, 95) ?? ""}
                  </p>
                  <div className="flex items-center gap-4 pt-1 text-xs">
                    <button
                      type="button"
                      onClick={() => startEditStep(step)}
                      className="cta-underline"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteStep(step.id)}
                      className="cursor-pointer text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {stepEditorOpen ? (
          <form onSubmit={handleSaveStep} className="space-y-5 pt-2">
            <p className="text-xs font-medium tracking-[0.16em] text-[var(--accent-gold)] uppercase">
              {editingStepId
                ? "EDITAR PASO AGENDADO"
                : "AGREGAR PASO AL CAMINO"}
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="step-delay" className="field-label block mb-1">
                  Días tras el registro
                </label>
                <input
                  id="step-delay"
                  type="number"
                  min={1}
                  max={365}
                  required
                  value={stepDelayDays}
                  onChange={(e) =>
                    setStepDelayDays(Number(e.target.value) || 1)
                  }
                  className="field-input"
                />
              </div>

              <div className="flex items-end pb-2">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-light)]">
                  <input
                    type="checkbox"
                    checked={stepEnabled}
                    onChange={(e) => setStepEnabled(e.target.checked)}
                    className="accent-[var(--accent-gold)]"
                  />
                  <span>Paso activo</span>
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="step-subject" className="field-label block mb-1">
                Asunto
              </label>
              <input
                id="step-subject"
                type="text"
                required
                maxLength={140}
                value={stepSubject}
                onChange={(e) => setStepSubject(e.target.value)}
                placeholder="Ej. Cómo dar el siguiente paso"
                className="field-input"
              />
            </div>

            <div>
              <label htmlFor="step-greeting" className="field-label block mb-1">
                Saludo inicial
              </label>
              <input
                id="step-greeting"
                type="text"
                required
                maxLength={80}
                value={stepGreeting}
                onChange={(e) => setStepGreeting(e.target.value)}
                className="field-input"
              />
            </div>

            <div>
              <label htmlFor="step-body" className="field-label block mb-1">
                Cuerpo del correo
              </label>
              <textarea
                id="step-body"
                rows={4}
                required
                value={stepBody}
                onChange={(e) => setStepBody(e.target.value)}
                className="field-input resize-y"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="step-cta-label"
                  className="field-label block mb-1"
                >
                  Botón (opcional)
                </label>
                <input
                  id="step-cta-label"
                  type="text"
                  maxLength={60}
                  value={stepCtaLabel}
                  onChange={(e) => setStepCtaLabel(e.target.value)}
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="step-cta-url" className="field-label block mb-1">
                  Enlace (https://...)
                </label>
                <input
                  id="step-cta-url"
                  type="url"
                  maxLength={500}
                  value={stepCtaUrl}
                  onChange={(e) => setStepCtaUrl(e.target.value)}
                  className="field-input"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" disabled={savingStep} className="btn-gold">
                {savingStep
                  ? "Guardando..."
                  : editingStepId
                    ? "Actualizar paso"
                    : "Guardar paso"}
              </button>
              <button
                type="button"
                onClick={() => resetStepForm(false)}
                className="cta-underline text-xs"
              >
                Cancelar
              </button>
            </div>
          </form>
          ) : null}
        </section>
      </div>
    </div>
  );
}
