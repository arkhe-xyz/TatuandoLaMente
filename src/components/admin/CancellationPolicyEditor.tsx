"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminFetch } from "@/lib/firebase/adminClientApi";
import type { SiteConfigLanding } from "@/lib/types/domain";

interface CancellationPolicyEditorProps {
  config: SiteConfigLanding;
  onConfigUpdated: (next: SiteConfigLanding) => void;
}

export function CancellationPolicyEditor({
  config,
  onConfigUpdated,
}: CancellationPolicyEditorProps) {
  const [policyText, setPolicyText] = useState(
    config.cancellationPolicyMarkdown
  );
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setPolicyText(config.cancellationPolicyMarkdown);
  }, [config]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      const res = await adminFetch<{ config: SiteConfigLanding }>("/api/config", {
        method: "PATCH",
        body: JSON.stringify({
          cancellationPolicyMarkdown: policyText.trim(),
        }),
      });
      onConfigUpdated(res.config);
      setStatusMessage("Políticas de cancelación publicadas en vivo.");
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "No se pudieron guardar las políticas."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-[50rem] space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
            MARCO LEGAL EN VIVO
          </p>
          <h2 className="section-heading text-[var(--ink-light)]">
            Políticas de Cancelación de Citas
          </h2>
        </div>

        <Link
          href="/cancelacion"
          target="_blank"
          rel="noopener noreferrer"
          className="cta-underline text-xs"
        >
          Ver página pública
        </Link>
      </div>

      <p className="text-sm text-[var(--ink-light-muted)]">
        Separa cada cláusula con una línea en blanco para mantener una lectura limpia y clara para las personas interesadas.
      </p>

      <div className="field-group">
        <label htmlFor="policy-markdown" className="field-label">
          Texto de las políticas (máximo 6000 caracteres)
        </label>
        <textarea
          id="policy-markdown"
          required
          minLength={10}
          maxLength={6000}
          rows={10}
          value={policyText}
          onChange={(e) => setPolicyText(e.target.value)}
          className="field-textarea min-h-[16rem]"
        />
      </div>

      {errorMessage ? (
        <p role="status" aria-live="polite" className="field-error">
          {errorMessage}
        </p>
      ) : null}

      {statusMessage ? (
        <p
          role="status"
          aria-live="polite"
          className="text-sm font-medium text-[var(--accent-gold)]"
        >
          {statusMessage}
        </p>
      ) : null}

      <button type="submit" disabled={saving} className="cta-gold">
        {saving ? "Publicando..." : "Publicar políticas"}
      </button>
    </form>
  );
}
