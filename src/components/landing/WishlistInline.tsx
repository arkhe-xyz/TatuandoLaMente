"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import type { PublicSiteConfigLanding } from "@/lib/types/domain";
import { getOrCreateTrackingContext } from "@/lib/analytics/tracker";

interface WishlistInlineProps {
  config: PublicSiteConfigLanding;
  onVideoMatrizClick?: () => void;
}

export function WishlistInline({ config, onVideoMatrizClick }: WishlistInlineProps) {
  const headingId = useId();
  const emailId = useId();
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      setErrorMessage("Ingresa un correo electrónico válido.");
      inputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const tracking = getOrCreateTrackingContext();
      const response = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          source: tracking.source,
          sessionId: tracking.sessionId,
        }),
      });

      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        setErrorMessage(
          payload.error ?? "No pudimos completar tu registro. Intenta nuevamente."
        );
        inputRef.current?.focus();
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMessage("Ocurrió un problema de conexión. Intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="editorial-container above-mandala grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-16">
      <div className="lg:col-span-6">
        <p className="above-mandala mb-4 text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)]">
          ARSENAL PRIVADO DE HERRAMIENTAS
        </p>
        <h2 id={headingId} className="section-heading mb-6 text-[var(--ink-light)]">
          Entra a la lista de la Mentoría
        </h2>
        <p className="max-w-[48ch] text-base text-[var(--ink-light-muted)]">
          Contenido gratuito, recursos, diseños y comunicación directa por WhatsApp
        </p>
      </div>

      <div className="lg:col-span-6">
        {!submitted ? (
          <form aria-labelledby={headingId} onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor={emailId} className="field-label text-[var(--ink-light)]">
                Correo electrónico <span aria-hidden="true">*</span>
              </label>
              <input
                ref={inputRef}
                id={emailId}
                name="email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="done"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                aria-invalid={errorMessage ? "true" : undefined}
                aria-describedby={errorMessage ? errorId : undefined}
                placeholder="tucorreo@ejemplo.com"
                className="field-input field-input-light-fill"
              />
              {errorMessage ? (
                <p id={errorId} role="status" aria-live="polite" className="field-error">
                  {errorMessage}
                </p>
              ) : null}
            </div>

            <button type="submit" disabled={submitting} className="cta-gold">
              {submitting ? "Registrando..." : "Suscríbete"}
            </button>

            <p className="mt-4 max-w-[44ch] text-xs leading-relaxed text-[var(--ink-light-muted)]">
              Al ingresar tu correo aceptas nuestra{" "}
              <Link
                href="/privacidad"
                className="border-b border-[var(--accent-gold)] text-[var(--ink-light)]"
              >
                Política de Privacidad
              </Link>{" "}
              y{" "}
              <Link
                href="/terminos"
                className="border-b border-[var(--accent-gold)] text-[var(--ink-light)]"
              >
                Términos y Condiciones de Uso
              </Link>
              .
            </p>
          </form>
        ) : (
          <div
            role="status"
            aria-live="polite"
            className="border-t border-[var(--hairline-gold)] pt-6"
          >
            <h3 className="mb-3 text-2xl font-semibold text-[var(--ink-light)]">
              {config.thankYouHeadline}
            </h3>
            <p className="mb-8 max-w-[48ch] text-base text-[var(--ink-light-muted)]">
              {config.thankYouMessage}
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <a
                href={config.videoMatrizUrl || config.youtubeChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onVideoMatrizClick?.()}
                className="cta-gold"
              >
                {config.videoMatrizUrl
                  ? "Ver Video Matriz en YouTube"
                  : "Ir al canal de YouTube"}
              </a>
              <a href="#inicio" className="cta-underline">
                Volver al inicio
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
