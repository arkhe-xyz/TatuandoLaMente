import Link from "next/link";
import { getPublicLandingConfig } from "@/lib/db/configRepo";

export const metadata = {
  title: "Políticas de Cancelación de Citas — Tatuando La Mente",
};

export const dynamic = "force-dynamic";

export default async function CancelacionPage() {
  const config = await getPublicLandingConfig();
  const paragraphs = config.cancellationPolicyMarkdown
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main id="contenido-principal" className="editorial-section surface-dark min-h-dvh">
      <div className="editorial-container max-w-[48rem]">
        <div className="mb-12 border-b border-[var(--hairline-gold)] pb-6">
          <Link href="/" className="cta-underline text-xs">
            Volver a tatuandolamente.ink
          </Link>
        </div>

        <p className="mb-4 text-xs tracking-[0.2em] text-[var(--accent-gold)]">
          AGENDA DE TATUAJE
        </p>
        <h1 className="section-heading mb-10 text-[var(--ink-light)]">
          Políticas de Cancelación de Citas
        </h1>

        <div className="space-y-6 text-base text-[var(--ink-light-muted)]">
          {paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className="border-b border-[var(--hairline-light)] pb-6 last:border-b-0"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </main>
  );
}
