"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { getOrCreateTrackingContext } from "@/lib/analytics/tracker";

interface ValoracionFormProps {
  minDate: string;
  maxDate: string;
}

type FieldErrors = Partial<
  Record<
    "nombre" | "telefono" | "fechaTentativa" | "lugarCuerpo" | "descripcionIdea",
    string
  >
>;

export function ValoracionForm({ minDate, maxDate }: ValoracionFormProps) {
  const headingId = useId();
  const nombreId = useId();
  const telefonoId = useId();
  const fechaId = useId();
  const fechaHintId = useId();
  const lugarId = useId();
  const ideaId = useId();
  const ideaHintId = useId();

  const nombreRef = useRef<HTMLInputElement | null>(null);
  const telefonoRef = useRef<HTMLInputElement | null>(null);
  const fechaRef = useRef<HTMLInputElement | null>(null);
  const lugarRef = useRef<HTMLInputElement | null>(null);
  const ideaRef = useRef<HTMLTextAreaElement | null>(null);

  const [nombre, setNombre] = useState("");
  const [countryCode, setCountryCode] = useState("+52");
  const [telefono, setTelefono] = useState("");
  const [fechaTentativa, setFechaTentativa] = useState("");
  const [lugarCuerpo, setLugarCuerpo] = useState("");
  const [descripcionIdea, setDescripcionIdea] = useState("");

  const [errors, setErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const clearFieldError = (field: keyof FieldErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (generalError) setGeneralError("");
  };

  const validateClient = (): FieldErrors => {
    const nextErrors: FieldErrors = {};
    const trimmedNombre = nombre.trim();
    const trimmedTel = telefono.replace(/\D/g, "");
    const trimmedLugar = lugarCuerpo.trim();
    const trimmedIdea = descripcionIdea.trim();

    if (trimmedNombre.length < 2 || trimmedNombre.length > 80) {
      nextErrors.nombre = "Ingresa tu nombre completo (2 a 80 caracteres).";
    } else if (!/^[\p{L}\p{M}\s'.-]+$/u.test(trimmedNombre)) {
      nextErrors.nombre = "El nombre contiene caracteres no permitidos.";
    }
    if (trimmedTel.length < 7 || trimmedTel.length > 15) {
      nextErrors.telefono = "Ingresa tu número de WhatsApp (7 a 15 dígitos).";
    }
    if (!fechaTentativa) {
      nextErrors.fechaTentativa = "Selecciona una fecha tentativa dentro de los próximos 7 días.";
    } else if (fechaTentativa < minDate || fechaTentativa > maxDate) {
      nextErrors.fechaTentativa = `La disponibilidad máxima es entre ${minDate} y ${maxDate}.`;
    }
    if (trimmedLugar.length < 2 || trimmedLugar.length > 80) {
      nextErrors.lugarCuerpo = "Indica la zona o lugar del cuerpo (2 a 80 caracteres).";
    } else if (!/^[\p{L}\p{M}\p{N}\s.,()/-]+$/u.test(trimmedLugar)) {
      nextErrors.lugarCuerpo = "El lugar del cuerpo contiene caracteres no permitidos.";
    }
    if (trimmedIdea.length < 20 || trimmedIdea.length > 1200) {
      nextErrors.descripcionIdea =
        "Describe tu idea con mayor detalle (entre 20 y 1200 caracteres).";
    } else if (/[<>]/.test(trimmedIdea)) {
      nextErrors.descripcionIdea =
        "La descripción contiene caracteres no permitidos (< o >).";
    }
    return nextErrors;
  };

  const focusFirstError = (nextErrors: FieldErrors) => {
    if (nextErrors.nombre) nombreRef.current?.focus();
    else if (nextErrors.telefono) telefonoRef.current?.focus();
    else if (nextErrors.fechaTentativa) fechaRef.current?.focus();
    else if (nextErrors.lugarCuerpo) lugarRef.current?.focus();
    else if (nextErrors.descripcionIdea) ideaRef.current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      focusFirstError(clientErrors);
      return;
    }

    setSubmitting(true);
    setGeneralError("");
    setErrors({});

    try {
      const tracking = getOrCreateTrackingContext();
      const response = await fetch("/api/valoracion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          telefono: `${countryCode} ${telefono.replace(/\D/g, "")}`,
          fechaTentativa,
          lugarCuerpo: lugarCuerpo.trim(),
          descripcionIdea: descripcionIdea.trim(),
          source: tracking.source,
          sessionId: tracking.sessionId,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (!response.ok || !payload.ok) {
        if (payload.fieldErrors) {
          setErrors(payload.fieldErrors);
          focusFirstError(payload.fieldErrors);
        } else {
          setGeneralError(
            payload.error ?? "No se pudo enviar tu solicitud. Intenta nuevamente."
          );
        }
        return;
      }

      setSubmitted(true);
    } catch {
      setGeneralError("Error de conexión al enviar tu valoración. Intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="above-mandala flex flex-col gap-10">
      <div>
        <h2 id={headingId} className="section-heading mb-4 text-[var(--ink-dark)]">
          Agenda tu valoración de tatuaje
        </h2>
        <p className="mb-5 max-w-[48ch] text-base text-[var(--ink-dark-muted)]">
          Cuéntame tu idea a detalle.
        </p>
        <p className="border-t border-[var(--hairline-dark)] pt-4 text-sm text-[var(--ink-dark-muted)]">
          Al agendar aceptas nuestra{" "}
          <Link
            href="/privacidad"
            className="border-b border-[var(--accent-gold)] font-medium text-[var(--ink-dark)]"
          >
            Política de Privacidad
          </Link>
          ,{" "}
          <Link
            href="/terminos"
            className="border-b border-[var(--accent-gold)] font-medium text-[var(--ink-dark)]"
          >
            Términos y Condiciones
          </Link>{" "}
          y{" "}
          <Link
            href="/cancelacion"
            className="border-b border-[var(--accent-gold)] font-medium text-[var(--ink-dark)]"
          >
            Políticas de Cancelación de Citas
          </Link>
          .
        </p>
      </div>

      <div>
        {!submitted ? (
          <form aria-labelledby={headingId} onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor={nombreId} className="field-label">
                Nombre <span aria-hidden="true">*</span>
              </label>
              <input
                ref={nombreRef}
                id={nombreId}
                name="nombre"
                type="text"
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
                enterKeyHint="next"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  clearFieldError("nombre");
                }}
                aria-invalid={errors.nombre ? "true" : undefined}
                aria-describedby={errors.nombre ? `${nombreId}-err` : undefined}
                className="field-input"
              />
              {errors.nombre ? (
                <p id={`${nombreId}-err`} role="status" aria-live="polite" className="field-error">
                  {errors.nombre}
                </p>
              ) : null}
            </div>

            <div className="field-group">
              <label htmlFor={telefonoId} className="field-label">
                Teléfono (WhatsApp) <span aria-hidden="true">*</span>
              </label>
              <div className="flex items-end gap-3">
                <select
                  aria-label="Código de país"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="field-input w-auto shrink-0 cursor-pointer pr-2"
                >
                  <option value="+52">MX +52</option>
                  <option value="+1">US/CA +1</option>
                  <option value="+34">ES +34</option>
                  <option value="+57">CO +57</option>
                  <option value="+54">AR +54</option>
                  <option value="+56">CL +56</option>
                  <option value="+51">PE +51</option>
                  <option value="+593">EC +593</option>
                  <option value="+502">GT +502</option>
                  <option value="+506">CR +506</option>
                  <option value="+507">PA +507</option>
                  <option value="+598">UY +598</option>
                  <option value="+58">VE +58</option>
                  <option value="+44">UK +44</option>
                </select>
                <input
                  ref={telefonoRef}
                  id={telefonoId}
                  name="telefono"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  required
                  minLength={7}
                  maxLength={15}
                  autoComplete="tel-national"
                  enterKeyHint="next"
                  placeholder="10 dígitos"
                  value={telefono}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, "");
                    setTelefono(digitsOnly);
                    clearFieldError("telefono");
                  }}
                  aria-invalid={errors.telefono ? "true" : undefined}
                  aria-describedby={errors.telefono ? `${telefonoId}-err` : undefined}
                  className="field-input min-w-0 flex-1"
                />
              </div>
              {errors.telefono ? (
                <p id={`${telefonoId}-err`} role="status" aria-live="polite" className="field-error">
                  {errors.telefono}
                </p>
              ) : null}
            </div>

            <div className="grid gap-x-10 md:grid-cols-2">
              <div className="field-group">
                <label htmlFor={fechaId} className="field-label">
                  Fecha tentativa para tu tatuaje <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={fechaRef}
                  id={fechaId}
                  name="fechaTentativa"
                  type="date"
                  required
                  min={minDate}
                  max={maxDate}
                  value={fechaTentativa}
                  onChange={(e) => {
                    setFechaTentativa(e.target.value);
                    clearFieldError("fechaTentativa");
                  }}
                  aria-invalid={errors.fechaTentativa ? "true" : undefined}
                  aria-describedby={
                    errors.fechaTentativa
                      ? `${fechaHintId} ${fechaId}-err`
                      : fechaHintId
                  }
                  className="field-input"
                />
                {errors.fechaTentativa ? (
                  <p id={`${fechaId}-err`} role="status" aria-live="polite" className="field-error">
                    {errors.fechaTentativa}
                  </p>
                ) : null}
              </div>

              <div className="field-group">
                <label htmlFor={lugarId} className="field-label">
                  Lugar del cuerpo <span aria-hidden="true">*</span>
                </label>
                <span className="text-xs text-[var(--ink-dark-muted)]">
                  Ejemplo: antebrazo, manga completa, espalda.
                </span>
                <input
                  ref={lugarRef}
                  id={lugarId}
                  name="lugarCuerpo"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  enterKeyHint="next"
                  value={lugarCuerpo}
                  onChange={(e) => {
                    setLugarCuerpo(e.target.value);
                    clearFieldError("lugarCuerpo");
                  }}
                  aria-invalid={errors.lugarCuerpo ? "true" : undefined}
                  aria-describedby={errors.lugarCuerpo ? `${lugarId}-err` : undefined}
                  className="field-input"
                />
                {errors.lugarCuerpo ? (
                  <p id={`${lugarId}-err`} role="status" aria-live="polite" className="field-error">
                    {errors.lugarCuerpo}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="field-group">
              <label htmlFor={ideaId} className="field-label">
                Descripción completa de la idea (lo más detallada posible){" "}
                <span aria-hidden="true">*</span>
              </label>
              <span id={ideaHintId} className="text-xs text-[var(--ink-dark-muted)]">
                Comparte concepto, tamaño aproximado, símbolos o referencias que imaginas.
              </span>
              <textarea
                ref={ideaRef}
                id={ideaId}
                name="descripcionIdea"
                required
                minLength={20}
                maxLength={1200}
                value={descripcionIdea}
                onChange={(e) => {
                  setDescripcionIdea(e.target.value);
                  clearFieldError("descripcionIdea");
                }}
                aria-invalid={errors.descripcionIdea ? "true" : undefined}
                aria-describedby={
                  errors.descripcionIdea
                    ? `${ideaHintId} ${ideaId}-err`
                    : ideaHintId
                }
                className="field-textarea"
              />
              {errors.descripcionIdea ? (
                <p id={`${ideaId}-err`} role="status" aria-live="polite" className="field-error">
                  {errors.descripcionIdea}
                </p>
              ) : null}
            </div>

            {generalError ? (
              <p role="status" aria-live="polite" className="field-error mb-4">
                {generalError}
              </p>
            ) : null}

            <button type="submit" disabled={submitting} className="cta-gold">
              {submitting ? "Enviando solicitud..." : "Solicitar valoración"}
            </button>
          </form>
        ) : (
          <div
            role="status"
            aria-live="polite"
            className="border-t border-[var(--hairline-dark)] pt-8"
          >
            <p className="above-mandala mb-2 text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)]">
              SOLICITUD RECIBIDA
            </p>
            <h3 className="mb-4 text-2xl font-semibold text-[var(--ink-dark)]">
              Gracias, {nombre}. Tu idea quedó registrada.
            </h3>
            <p className="mb-8 max-w-[48ch] text-base text-[var(--ink-dark-muted)]">
              Revisaré los detalles de tu tatuaje para la fecha tentativa ({fechaTentativa}) y te escribiré directamente por WhatsApp al {countryCode} {telefono}.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setNombre("");
                setCountryCode("+52");
                setTelefono("");
                setFechaTentativa("");
                setLugarCuerpo("");
                setDescripcionIdea("");
              }}
              className="cta-underline text-[var(--ink-dark)]"
            >
              Enviar otra solicitud
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
