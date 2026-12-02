"use client";

import { useState } from "react";
import { adminFetch } from "@/lib/firebase/adminClientApi";
import type { AuthenticatedAdminUser } from "@/components/admin/AdminAuthGuard";

interface AdminAccountSectionProps {
  adminUser: AuthenticatedAdminUser;
  onEmailUpdated: (nextEmail: string) => void;
}

export function AdminAccountSection({
  adminUser,
  onEmailUpdated,
}: AdminAccountSectionProps) {
  const [newEmail, setNewEmail] = useState(adminUser.email);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      const res = await adminFetch<{ email: string }>("/api/admin/account", {
        method: "PATCH",
        body: JSON.stringify({ newEmail: newEmail.trim() }),
      });
      onEmailUpdated(res.email);
      setStatusMessage(
        "Correo actualizado. Tu UID, historial y permisos administrativos siguen intactos."
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el correo."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[44rem] space-y-10">
      <div>
        <p className="mb-2 text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
          IDENTIDAD POR UID
        </p>
        <h2 className="section-heading mb-4 text-[var(--ink-light)]">
          Cuenta y cambio de correo oficial
        </h2>
        <p className="text-sm text-[var(--ink-light-muted)]">
          Tus permisos en Tatuando La Mente dependen exclusivamente de tu UID único en Firebase, por lo que puedes cambiar tu correo al oficial en cualquier momento sin perder propiedad ni registros.
        </p>
      </div>

      <dl className="grid gap-6 border-y border-[var(--hairline-light)] py-6 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-[var(--ink-light-muted)]">Nombre</dt>
          <dd className="mt-1 font-medium text-[var(--ink-light)]">
            {adminUser.displayName}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[var(--ink-light-muted)]">UID permanente</dt>
          <dd className="mt-1 break-all font-mono text-xs text-[var(--accent-gold)]">
            {adminUser.uid}
          </dd>
        </div>
      </dl>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="field-group">
          <label htmlFor="admin-email-update" className="field-label">
            Correo electrónico de acceso
          </label>
          <input
            id="admin-email-update"
            type="email"
            required
            maxLength={254}
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="field-input"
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
          {saving ? "Actualizando..." : "Actualizar correo de acceso"}
        </button>
      </form>
    </div>
  );
}
