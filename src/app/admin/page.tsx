"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AdminAuthGuard,
  type AuthenticatedAdminUser,
} from "@/components/admin/AdminAuthGuard";
import { AnalyticsOverview } from "@/components/admin/AnalyticsOverview";
import { MediaConfigSection } from "@/components/admin/MediaConfigSection";
import { EmailTemplateEditor } from "@/components/admin/EmailTemplateEditor";
import { CancellationPolicyEditor } from "@/components/admin/CancellationPolicyEditor";
import { WishlistTable } from "@/components/admin/WishlistTable";
import { ValoracionesInbox } from "@/components/admin/ValoracionesInbox";
import { AdminAccountSection } from "@/components/admin/AdminAccountSection";
import { adminFetch } from "@/lib/firebase/adminClientApi";
import type { SiteConfigLanding } from "@/lib/types/domain";

type AdminTab =
  | "analytics"
  | "media"
  | "email"
  | "policy"
  | "wishlist"
  | "valoraciones"
  | "account";

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: "analytics", label: "Analítica" },
  { id: "media", label: "Videos y Enlaces" },
  { id: "email", label: "Correo Wishlist" },
  { id: "policy", label: "Políticas" },
  { id: "wishlist", label: "Wishlist Mentoría" },
  { id: "valoraciones", label: "Valoraciones" },
  { id: "account", label: "Cuenta" },
];

function AdminWorkspace({
  adminUser,
  onSignOut,
  onEmailUpdated,
}: {
  adminUser: AuthenticatedAdminUser;
  onSignOut: () => Promise<void>;
  onEmailUpdated: (nextEmail: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<AdminTab>("analytics");
  const [config, setConfig] = useState<SiteConfigLanding | null>(null);
  const [configError, setConfigError] = useState("");

  useEffect(() => {
    let active = true;
    adminFetch<{ config: SiteConfigLanding }>("/api/config")
      .then((res) => {
        if (active) setConfig(res.config);
      })
      .catch((err) => {
        if (active) {
          setConfigError(
            err instanceof Error
              ? err.message
              : "No se pudo cargar la configuración."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="editorial-section surface-dark min-h-dvh">
      <div className="editorial-container space-y-10">
        <header className="flex flex-wrap items-baseline justify-between gap-6 border-b border-[var(--hairline-gold)] pb-6">
          <div>
            <p className="mb-2 text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
              PORTAL PRIVADO · TATUANDO LA MENTE
            </p>
            <h1 className="section-heading text-[var(--ink-light)]">
              Panel de Operación
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <span className="text-[var(--ink-light-muted)]">
              {adminUser.displayName} ({adminUser.email})
            </span>
            <Link href="/" className="cta-underline text-xs">
              Ver sitio público
            </Link>
            <button
              type="button"
              onClick={onSignOut}
              className="cta-underline text-xs"
            >
              Cerrar sesión
            </button>
          </div>
        </header>

        <nav
          role="tablist"
          aria-label="Secciones del portal privado"
          className="flex gap-6 overflow-x-auto border-b border-[var(--hairline-light)]"
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="admin-tab shrink-0"
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <main id="contenido-principal" className="pt-2">
          {activeTab === "analytics" ? <AnalyticsOverview /> : null}

          {activeTab === "wishlist" ? <WishlistTable /> : null}

          {activeTab === "valoraciones" ? <ValoracionesInbox /> : null}

          {activeTab === "account" ? (
            <AdminAccountSection
              adminUser={adminUser}
              onEmailUpdated={onEmailUpdated}
            />
          ) : null}

          {(activeTab === "media" ||
            activeTab === "email" ||
            activeTab === "policy") &&
          !config ? (
            <p className="py-8 text-sm text-[var(--ink-light-muted)]">
              {configError || "Cargando configuración viva..."}
            </p>
          ) : null}

          {activeTab === "media" && config ? (
            <MediaConfigSection config={config} onConfigUpdated={setConfig} />
          ) : null}

          {activeTab === "email" && config ? (
            <EmailTemplateEditor config={config} onConfigUpdated={setConfig} />
          ) : null}

          {activeTab === "policy" && config ? (
            <CancellationPolicyEditor
              config={config}
              onConfigUpdated={setConfig}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <AdminAuthGuard>
      {({ adminUser, onSignOut, onEmailUpdated }) => (
        <AdminWorkspace
          adminUser={adminUser}
          onSignOut={onSignOut}
          onEmailUpdated={onEmailUpdated}
        />
      )}
    </AdminAuthGuard>
  );
}
