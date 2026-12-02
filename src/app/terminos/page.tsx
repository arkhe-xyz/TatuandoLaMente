import Link from "next/link";

export const metadata = {
  title: "Términos y Condiciones — Tatuando La Mente",
};

export default function TerminosPage() {
  return (
    <main id="contenido-principal" className="editorial-section surface-dark min-h-dvh">
      <div className="editorial-container max-w-[48rem]">
        <div className="mb-12 border-b border-[var(--hairline-gold)] pb-6">
          <Link href="/" className="cta-underline text-xs">
            Volver a tatuandolamente.ink
          </Link>
        </div>

        <p className="mb-4 text-xs tracking-[0.2em] text-[var(--accent-gold)]">
          MARCO LEGAL
        </p>
        <h1 className="section-heading mb-10 text-[var(--ink-light)]">
          Términos y Condiciones
        </h1>

        <div className="space-y-8 text-base text-[var(--ink-light-muted)]">
          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              1. Alcance del Sitio
            </h2>
            <p>
              tatuandolamente.ink es el espacio oficial de Javier Carrillo para el registro anticipado (Wishlist) a su Mentoría y Manuales de Implementación, así como para la solicitud de citas de valoración de tatuaje.
            </p>
          </section>

          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              2. Solicitudes de Valoración de Tatuaje
            </h2>
            <p>
              Enviar una solicitud de valoración representa una propuesta inicial de idea y fecha tentativa sujeta a revisión artística, viabilidad técnica y confirmación directa por parte de Javier Carrillo vía telefónica o WhatsApp.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              3. Propiedad Intelectual
            </h2>
            <p>
              Los videos, textos, logotipos, recursos de la Mentoría y diseños exhibidos en esta plataforma pertenecen a Javier Carrillo / Tatuando La Mente. Queda prohibida su reproducción comercial sin autorización previa.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
