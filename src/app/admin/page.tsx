"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AdminAuthGuard,
  type AuthenticatedAdminUser,
} from "@/components/admin/AdminAuthGuard";
import { AnalyticsOverview } from "@/components/admin/AnalyticsOverview";
import { MediaConfigSection } from "@/components/admin/MediaConfigSection";
import { EmailWorkspaceSection } from "@/components/admin/EmailWorkspaceSection";
import { CancellationPolicyEditor } from "@/components/admin/CancellationPolicyEditor";
import { WishlistTable } from "@/components/admin/WishlistTable";
import { ValoracionesInbox } from "@/components/admin/ValoracionesInbox";
import { AdminAccountSection } from "@/components/admin/AdminAccountSection";
import { adminFetch } from "@/lib/firebase/adminClientApi";
import type { SiteConfigLanding } from "@/lib/types/domain";

type AdminTheme = "dark" | "mid" | "light";

const ADMIN_THEME_STORAGE_KEY = "tlm_admin_theme";

const ADMIN_THEMES: Array<{ id: AdminTheme; label: string }> = [
  { id: "dark", label: "Oscuro" },
  { id: "mid", label: "Intermedio" },
  { id: "light", label: "Claro" },
];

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
  const [adminTheme, setAdminTheme] = useState<AdminTheme>("dark");
  const [config, setConfig] = useState<SiteConfigLanding | null>(null);
  const [configError, setConfigError] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ADMIN_THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "mid" || saved === "light") {
        setAdminTheme(saved);
      }
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, []);

  const handleThemeChange = (nextTheme: AdminTheme) => {
    setAdminTheme(nextTheme);
    try {
      window.localStorage.setItem(ADMIN_THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignorar si localStorage no está disponible
    }
  };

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
    <div
      data-admin-theme={adminTheme}
      className="editorial-section surface-dark min-h-dvh transition-colors duration-200"
    >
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
            <div
              role="group"
              aria-label="Apariencia del portal"
              className="flex items-center gap-3 border-b border-[var(--hairline-light)] pb-0.5 text-xs"
            >
              {ADMIN_THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => handleThemeChange(theme.id)}
                  aria-pressed={adminTheme === theme.id}
                  className={`cursor-pointer transition-colors ${
                    adminTheme === theme.id
                      ? "font-semibold text-[var(--accent-gold)]"
                      : "text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
                  }`}
                >
                  {theme.label}
                </button>
              ))}
            </div>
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

          {activeTab === "wishlist" ? (
            <WishlistTable
              categories={config?.wishlistCategories}
              onCategoriesUpdated={(nextCategories) =>
                setConfig((prev) =>
                  prev ? { ...prev, wishlistCategories: nextCategories } : prev
                )
              }
            />
          ) : null}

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
            <EmailWorkspaceSection config={config} onConfigUpdated={setConfig} />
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
