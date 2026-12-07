"use client";

import { useState } from "react";
import { EmailCampaignsManager } from "@/components/admin/EmailCampaignsManager";
import { EmailTemplateEditor } from "@/components/admin/EmailTemplateEditor";
import type { SiteConfigLanding } from "@/lib/types/domain";

type EmailSubTab = "welcome" | "campaigns";

export function EmailWorkspaceSection({
  config,
  onConfigUpdated,
}: {
  config: SiteConfigLanding;
  onConfigUpdated: (next: SiteConfigLanding) => void;
}) {
  const [subTab, setSubTab] = useState<EmailSubTab>("welcome");

  return (
    <div className="space-y-10">
      <div
        role="tablist"
        aria-label="Secciones de Correo Wishlist"
        className="flex gap-6 border-b border-[var(--hairline-light)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "welcome"}
          onClick={() => setSubTab("welcome")}
          className="admin-tab"
        >
          Correo de bienvenida
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "campaigns"}
          onClick={() => setSubTab("campaigns")}
          className="admin-tab"
        >
          Envíos y Camino de Correos
        </button>
      </div>

      {subTab === "welcome" ? (
        <EmailTemplateEditor config={config} onConfigUpdated={onConfigUpdated} />
      ) : (
        <EmailCampaignsManager categories={config.wishlistCategories} />
      )}
    </div>
  );
}
