"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { PublicSiteConfigLanding } from "@/lib/types/domain";
import { getOrCreateTrackingContext } from "@/lib/analytics/tracker";

interface WishlistDialogProps {
  open: boolean;
  onClose: () => void;
  config: PublicSiteConfigLanding;
  onVideoMatrizClick?: () => void;
}

export function WishlistDialog({
  open,
  onClose,
  config,
  onVideoMatrizClick,
}: WishlistDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const headingId = useId();
  const emailId = useId();
  const errorId = useId();

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleNativeClose = () => {
    onClose();
  };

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

  const hasVideoMatriz = Boolean(config.videoMatrizUrl);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onClose={handleNativeClose}
      className="wishlist-dialog"
    >
      <div className="editorial-container flex min-h-full flex-col justify-between py-4">
        <div className="flex items-center justify-between border-b border-[var(--hairline-gold)] pb-5">
          <span className="text-sm font-medium tracking-widest text-[var(--accent-gold)]">
            MENTORÍA · TATUANDO LA MENTE
          </span>
          <button
            type="button"
            onClick={onClose}
            className="cta-underline"
            aria-label="Cerrar ventana de suscripción"
          >
            Cerrar
          </button>
        </div>

        <div className="my-auto max-w-[40rem] py-12">
          {!submitted ? (
            <form
              aria-labelledby={headingId}
              onSubmit={handleSubmit}
              noValidate
            >
              <h2 id={headingId} className="section-heading mb-4 text-[var(--ink-light)]">
                Únete al Wishlist de la Mentoría
              </h2>
              <p className="mb-10 max-w-[52ch] text-base text-[var(--ink-light-muted)]">
                Deja únicamente tu correo electrónico para recibir acceso prioritario a la Mentoría y a los Manuales de Implementación junto con mi arsenal privado de herramientas y recursos.
              </p>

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
                  className="field-input"
                />
                {errorMessage ? (
                  <p id={errorId} role="status" aria-live="polite" className="field-error">
                    {errorMessage}
                  </p>
                ) : null}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="cta-gold mt-2"
              >
                {submitting ? "Registrando..." : "Confirmar suscripción"}
              </button>

              <p className="mt-4 max-w-[44ch] text-xs leading-relaxed text-[var(--ink-light-muted)]">
                Al ingresar tu correo aceptas nuestra{" "}
                <Link
                  href="/privacidad"
                  onClick={onClose}
                  className="border-b border-[var(--accent-gold)] text-[var(--ink-light)]"
                >
                  Política de Privacidad
                </Link>{" "}
                y{" "}
                <Link
                  href="/terminos"
                  onClick={onClose}
                  className="border-b border-[var(--accent-gold)] text-[var(--ink-light)]"
                >
                  Términos y Condiciones de Uso
                </Link>
                .
              </p>
            </form>
          ) : (
            <div role="status" aria-live="polite">
              <p className="mb-3 text-sm tracking-widest text-[var(--accent-gold)]">
                REGISTRO CONFIRMADO
              </p>
              <h2 id={headingId} className="section-heading mb-5 text-[var(--ink-light)]">
                {config.thankYouHeadline}
              </h2>
              <p className="mb-10 max-w-[52ch] text-base text-[var(--ink-light-muted)]">
                {config.thankYouMessage}
              </p>

              <div className="flex flex-wrap items-center gap-6">
                {hasVideoMatriz ? (
                  <a
                    href={config.videoMatrizUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onVideoMatrizClick?.()}
                    className="cta-gold"
                  >
                    Ir al Video Matriz de YouTube
                  </a>
                ) : (
                  <a
                    href={config.youtubeChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onVideoMatrizClick?.()}
                    className="cta-gold"
                  >
                    Explorar canal de YouTube
                  </a>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="cta-underline"
                >
                  Volver a tatuandolamente.ink
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="border-t border-[var(--hairline-light)] pt-5 text-xs text-[var(--ink-light-muted)]">
          Este registro es exclusivo para personas interesadas en la Mentoría.
        </p>
      </div>
    </dialog>
  );
}
