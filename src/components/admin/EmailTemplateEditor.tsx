"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/firebase/adminClientApi";
import type { SiteConfigLanding } from "@/lib/types/domain";

interface EmailTemplateEditorProps {
  config: SiteConfigLanding;
  onConfigUpdated: (next: SiteConfigLanding) => void;
}

export function EmailTemplateEditor({
  config,
  onConfigUpdated,
}: EmailTemplateEditorProps) {
  const [subject, setSubject] = useState(config.wishlistEmailTemplate.subject);
  const [greeting, setGreeting] = useState(config.wishlistEmailTemplate.greeting);
  const [bodyText, setBodyText] = useState(
    config.wishlistEmailTemplate.bodyParagraphs.join("\n\n")
  );
  const [ctaLabel, setCtaLabel] = useState(config.wishlistEmailTemplate.ctaLabel);
  const [ctaUrl, setCtaUrl] = useState(config.wishlistEmailTemplate.ctaUrl);

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setSubject(config.wishlistEmailTemplate.subject);
    setGreeting(config.wishlistEmailTemplate.greeting);
    setBodyText(config.wishlistEmailTemplate.bodyParagraphs.join("\n\n"));
    setCtaLabel(config.wishlistEmailTemplate.ctaLabel);
    setCtaUrl(config.wishlistEmailTemplate.ctaUrl);
  }, [config]);

  const parsedParagraphs = bodyText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 8);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage("");
    setErrorMessage("");

    if (parsedParagraphs.length === 0) {
      setErrorMessage("Ingresa al menos un párrafo para el correo.");
      setSaving(false);
      return;
    }

    try {
      const res = await adminFetch<{ config: SiteConfigLanding }>("/api/config", {
        method: "PATCH",
        body: JSON.stringify({
          wishlistEmailTemplate: {
            subject: subject.trim(),
            greeting: greeting.trim(),
            bodyParagraphs: parsedParagraphs,
            ctaLabel: ctaLabel.trim(),
            ctaUrl: ctaUrl.trim(),
          },
        }),
      });
      onConfigUpdated(res.config);
      setStatusMessage("Plantilla de correo actualizada en vivo.");
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "No se pudo guardar la plantilla del correo."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <form onSubmit={handleSubmit} className="space-y-2 lg:col-span-7">
        <p className="mb-2 text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
          RESEND · CORREO AUTOMÁTICO
        </p>
        <h2 className="section-heading mb-4 text-[var(--ink-light)]">
          Plantilla del Wishlist de Mentoría
        </h2>
        <p className="mb-8 text-sm text-[var(--ink-light-muted)]">
          Este mensaje se envía automáticamente cada vez que alguien deja su correo. Separa cada párrafo con una línea en blanco.
        </p>

        <div className="field-group">
          <label htmlFor="email-subject" className="field-label">
            Asunto del correo
          </label>
          <input
            id="email-subject"
            type="text"
            required
            maxLength={140}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="field-group">
          <label htmlFor="email-greeting" className="field-label">
            Saludo inicial
          </label>
          <input
            id="email-greeting"
            type="text"
            required
            maxLength={80}
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="field-group">
          <label htmlFor="email-body" className="field-label">
            Cuerpo del correo (hasta 8 párrafos)
          </label>
          <textarea
            id="email-body"
            required
            maxLength={4800}
            rows={6}
            value={bodyText}
            onChange={(e) => setBodyText(e.target.value)}
            className="field-textarea"
          />
        </div>

        <div className="grid gap-x-8 md:grid-cols-2">
          <div className="field-group">
            <label htmlFor="email-cta-label" className="field-label">
              Texto del botón
            </label>
            <input
              id="email-cta-label"
              type="text"
              required
              maxLength={60}
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              className="field-input"
            />
          </div>

          <div className="field-group">
            <label htmlFor="email-cta-url" className="field-label">
              Enlace del botón (Arsenal privado / Video)
            </label>
            <input
              id="email-cta-url"
              type="url"
              required
              maxLength={500}
              placeholder="https://..."
              value={ctaUrl}
              onChange={(e) => setCtaUrl(e.target.value)}
              className="field-input"
            />
          </div>
        </div>

        {errorMessage ? (
          <p role="status" aria-live="polite" className="field-error pb-3">
            {errorMessage}
          </p>
        ) : null}

        {statusMessage ? (
          <p
            role="status"
            aria-live="polite"
            className="pb-3 text-sm font-medium text-[var(--accent-gold)]"
          >
            {statusMessage}
          </p>
        ) : null}

        <button type="submit" disabled={saving} className="cta-gold">
          {saving ? "Guardando..." : "Actualizar plantilla de correo"}
        </button>
      </form>

      {/* Vista previa editorial abierta (cero contenedores) */}
      <aside
        aria-label="Vista previa del correo"
        className="border-t border-[var(--hairline-gold)] pt-8 lg:col-span-5 lg:border-t-0 lg:border-s lg:ps-10 lg:pt-0"
      >
        <p className="mb-6 text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
          VISTA PREVIA EDITORIAL
        </p>

        <div className="space-y-5 border-t border-[var(--hairline-light)] pt-6">
          <p className="text-xs text-[var(--ink-light-muted)]">
            Asunto: <span className="text-[var(--ink-light)]">{subject}</span>
          </p>
          <p className="text-base font-semibold text-[var(--ink-light)]">
            {greeting}
          </p>
          <div className="space-y-4 text-sm text-[var(--ink-light-muted)]">
            {parsedParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          <div className="pt-2">
            <span className="cta-gold pointer-events-none">{ctaLabel || "Abrir"}</span>
          </div>
          <p className="border-t border-[var(--hairline-light)] pt-4 text-xs text-[var(--ink-light-muted)]">
            Destino: {ctaUrl || "https://tatuandolamente.ink"}
          </p>
        </div>
      </aside>
    </div>
  );
}
