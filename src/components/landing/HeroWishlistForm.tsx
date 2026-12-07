"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import type { PublicSiteConfigLanding } from "@/lib/types/domain";
import { getOrCreateTrackingContext } from "@/lib/analytics/tracker";

interface HeroWishlistFormProps {
  config: PublicSiteConfigLanding;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onVideoMatrizClick?: () => void;
}

export function HeroWishlistForm({
  config,
  inputRef,
  onVideoMatrizClick,
}: HeroWishlistFormProps) {
  const headingId = useId();
  const emailId = useId();
  const errorId = useId();
  const localInputRef = useRef<HTMLInputElement | null>(null);
  const resolvedInputRef = inputRef ?? localInputRef;

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      setErrorMessage("Ingresa un correo electrónico válido.");
      resolvedInputRef.current?.focus();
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
        resolvedInputRef.current?.focus();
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
    <div className="above-mandala flex w-full max-w-[40rem] flex-col items-center text-center">
      <div className="select-none">
        <div className="reveal-mask mb-3">
          <p className="reveal-line reveal-delay-1 hero-knockout-eyebrow text-xs font-medium tracking-[0.26em] text-[var(--accent-gold)] uppercase">
            BIENVENIDO A TATUANDO LA MENTE
          </p>
        </div>

        <div className="reveal-mask mb-5">
          <h2
            id={headingId}
            className="reveal-line reveal-delay-2 hero-knockout-heading font-[family-name:var(--font-heading)] text-[clamp(1.6rem,1.05rem+2.5vw,3rem)] leading-[1.08] font-bold tracking-[-0.01em] text-[var(--ink-light)]"
          >
            Accede a mi Arsenal Privado
          </h2>
        </div>
      </div>

      {!submitted ? (
        <form
          aria-labelledby={headingId}
          onSubmit={handleSubmit}
          noValidate
          data-no-draw="true"
          className="reveal-line reveal-delay-3 pointer-events-auto flex w-full max-w-[26rem] flex-col items-center gap-5"
        >
          <div className="w-full">
            <label htmlFor={emailId} className="visually-hidden">
              Correo electrónico
            </label>
            <div className="hero-input-wrap">
              <input
                ref={resolvedInputRef}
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
                placeholder="Correo"
                className="hero-email-input"
              />
            </div>
            {errorMessage ? (
              <p
                id={errorId}
                role="status"
                aria-live="polite"
                className="above-mandala field-error mt-2 text-center"
              >
                {errorMessage}
              </p>
            ) : null}
          </div>

          <button type="submit" disabled={submitting} className="cta-gold">
            {submitting ? "Registrando..." : "Suscríbete Ahora"}
          </button>

          <p className="above-mandala text-center text-[11px] text-[var(--ink-light-muted)]">
            Al continuar aceptas{" "}
            <Link
              href="/privacidad"
              className="border-b border-[var(--accent-gold)] text-[var(--ink-light)]"
            >
              Privacidad
            </Link>{" "}
            y{" "}
            <Link
              href="/terminos"
              className="border-b border-[var(--accent-gold)] text-[var(--ink-light)]"
            >
              Términos
            </Link>
            .
          </p>
        </form>
      ) : (
        <div
          role="status"
          aria-live="polite"
          data-no-draw="true"
          className="pointer-events-auto flex w-full max-w-[30rem] flex-col items-center border-t border-[var(--hairline-gold)] pt-6"
        >
          <p className="above-mandala mb-2 text-xs font-medium tracking-[0.22em] text-[var(--accent-gold)] uppercase">
            {config.thankYouHeadline}
          </p>
          <p className="mb-6 text-sm text-[var(--ink-light-muted)] sm:text-base">
            {config.thankYouMessage}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6">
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
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setEmail("");
              }}
              className="cta-underline"
            >
              Volver
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
